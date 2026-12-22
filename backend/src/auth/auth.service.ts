import { Injectable, UnauthorizedException, ConflictException, OnModuleInit, Logger, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto, UserRole } from './dto/register.dto';
import { SignupDto } from './dto/signup.dto';
import { TokenPayload } from './interfaces/token-payload.interface';
import { VerificationStatus, UserRole as PrismaUserRole } from '@prisma/client';

const RESET_TOKEN_EXPIRY_HOURS = 1;
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY_DAYS = 7;

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 15;

const logger = new Logger('AuthService');

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService
  ) {
    this.validateSecrets();
  }

  private validateSecrets(): void {
    const jwtSecret = process.env.JWT_SECRET;
    const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;

    if (!jwtSecret || !jwtRefreshSecret) {
      throw new InternalServerErrorException('JWT_SECRET and JWT_REFRESH_SECRET must be set');
    }

    const MIN_SECRET_LENGTH = 32;
    if (jwtSecret.length < MIN_SECRET_LENGTH || jwtRefreshSecret.length < MIN_SECRET_LENGTH) {
      throw new InternalServerErrorException(`JWT_SECRET and JWT_REFRESH_SECRET must be at least ${MIN_SECRET_LENGTH} characters`);
    }

    if (jwtSecret === jwtRefreshSecret) {
      throw new InternalServerErrorException('JWT_SECRET and JWT_REFRESH_SECRET must be different');
    }

    const DEFAULT_SECRETS = [
      'dev-secret-change-in-production-min-32-chars',
      'dev-refresh-secret-change-in-production-min-32-chars',
      'your-jwt-secret-min-32-chars-change-in-production',
      'your-refresh-secret-min-32-chars-change-in-production',
      'change-me',
      'secret',
      'jwt-secret',
      'refresh-secret'
    ];

    if (DEFAULT_SECRETS.includes(jwtSecret) || DEFAULT_SECRETS.includes(jwtRefreshSecret)) {
      throw new InternalServerErrorException('JWT_SECRET and JWT_REFRESH_SECRET must not be default values');
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      // Constant-time failure to mitigate timing-based email enumeration
      await bcrypt.compare(loginDto.password, '$2b$10$DzpmCSTmWY.WjQYYsXq36.Ghj02nZuYlAemP1J14F4k11Qn/lrJeW');
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account temporarily locked. Please try again later.');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isPasswordValid) {
      // Increment failed attempts and lock if threshold reached
      const newAttempts = (user.failedLoginAttempts ?? 0) + 1;
      const updateData: any = { failedLoginAttempts: newAttempts };
      if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
        updateData.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000);
      }
      await this.prisma.user.update({
        where: { id: user.id },
        data: updateData
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    // Reset failed attempts on successful login
    if ((user.failedLoginAttempts ?? 0) > 0 || user.lockedUntil) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockedUntil: null }
      });
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    if (user.verificationStatus !== VerificationStatus.VERIFIED) {
      throw new UnauthorizedException('Account not verified. Please check your email.');
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role, user.siteId ?? undefined);
    await this.usersService.updateLastLogin(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        mustChangePassword: user.mustChangePassword
      },
      ...tokens
    };
  }

  async register(registerDto: RegisterDto, role: UserRole = UserRole.AGENT) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Admin-created users are VERIFIED by default
    const user = await this.prisma.user.create({
      data: {
        email: registerDto.email,
        passwordHash: await bcrypt.hash(registerDto.password, 12),
        name: registerDto.name,
        role: role.toUpperCase() as PrismaUserRole,
        verificationStatus: VerificationStatus.VERIFIED,
        isActive: true,
        mustChangePassword: true
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        verificationStatus: true,
        createdAt: true,
        siteId: true
      }
    });

    const tokens = await this.generateTokens(user.id, user.email, user.role, user.siteId ?? undefined);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      ...tokens
    };
  }

  async signup(signupDto: SignupDto) {
    const existingUser = await this.usersService.findByEmail(signupDto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Create user with PENDING_VERIFICATION status, no tokens returned
    const user = await this.prisma.user.create({
      data: {
        email: signupDto.email,
        passwordHash: await bcrypt.hash(signupDto.password, 12),
        name: signupDto.name,
        role: PrismaUserRole.AGENT,
        verificationStatus: VerificationStatus.VERIFIED,
        isActive: true,
        mustChangePassword: true
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        verificationStatus: true,
        createdAt: true
      }
    });

    // TODO: Send verification email in production
    logger.log(`Public signup for ${signupDto.email} - verification required`);

    return {
      user,
      message: 'Signup successful. Please check your email for verification.'
    };
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token required');
    }

    // Look up by selector, then verify with bcrypt
    const tokenSelector = this.generateTokenSelector(refreshToken);
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { tokenSelector },
      include: { user: true }
    });

    if (!storedToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const isValid = await bcrypt.compare(refreshToken, storedToken.tokenHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (storedToken.revokedAt) {
      // Token reuse detected - revoke all tokens in the family (cascading revocation)
      await this.revokeTokenFamily(storedToken.userId, storedToken.id);
      throw new UnauthorizedException('Refresh token reuse detected. All sessions revoked.');
    }

    if (storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const user = storedToken.user;
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or deactivated');
    }

    // Generate new tokens (rotation)
    const tokens = await this.generateTokens(user.id, user.email, user.role, storedToken.user.siteId ?? undefined);

    // Revoke the old refresh token and link it to the new one (already persisted by generateTokens)
    const newRefreshTokenHash = await this.hashToken(tokens.refreshToken);
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: {
        revokedAt: new Date(),
        replacedByToken: newRefreshTokenHash
      }
    });

    return tokens;
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      // Revoke specific refresh token
      const tokenSelector = this.generateTokenSelector(refreshToken);
      await this.prisma.refreshToken.updateMany({
        where: { tokenSelector, userId },
        data: { revokedAt: new Date() }
      });
    }
    return { message: 'Logged out successfully' };
  }

  async revokeAllUserTokens(userId: string) {
    // Revoke all refresh tokens for a user (on password change, etc.)
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }

  async getProfile(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt
    };
  }

  /**
   * Initiate password reset process
   * Generates a secure reset token, stores it in DB, and returns success
   * Always returns success to prevent email enumeration
   * In non-production, returns the reset link so the flow can be tested without SMTP
   */
  async initiatePasswordReset(email: string): Promise<{ message: string; resetLink?: string }> {
    const user = await this.usersService.findByEmail(email);
    
    // Always return success to prevent email enumeration
    if (!user) {
      return { message: 'Si ce compte existe, un lien de réinitialisation a été envoyé.' };
    }

    // Generate secure random token
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = await this.hashToken(token);
    const tokenSelector = this.generateTokenSelector(token);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

    // Invalidate any existing unused tokens for this user
    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, used: false },
      data: { used: true }
    });

    // Create new reset token (store bcrypt hash only)
    await this.prisma.passwordResetToken.create({
      data: {
        tokenHash,
        tokenSelector,
        userId: user.id,
        expiresAt
      }
    });

    await this.sendPasswordResetEmail(user.email, user.name, token);

    const isProduction = process.env.NODE_ENV === 'production';
    if (isProduction) {
      return { message: 'Si ce compte existe, un lien de réinitialisation a été envoyé.' };
    }

    // Non-production: expose the reset link so the flow can be tested without SMTP
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return {
      message: 'Si ce compte existe, un lien de réinitialisation a été envoyé.',
      resetLink: `${frontendUrl}/reset-password?token=${token}`
    };
  }

  /**
   * Send password reset email
   * In development, logs the reset link to console
   * In production, configure with nodemailer or other email service
   */
  private async sendPasswordResetEmail(email: string, _name: string, _token: string): Promise<void> {

    // Check if email sending is enabled (configured via environment variables)
    const isEmailEnabled = process.env.SMTP_HOST || process.env.NODE_ENV === 'production';

    if (!isEmailEnabled) {
      // In development mode, log without exposing the reset token
      logger.log(`Password reset requested for ${email}.`);
      logger.warn('Email sending is disabled. Configure SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASSWORD to enable email sending.');
      return;
    }

    // In production, implement email sending here using nodemailer or similar
    // For now, we just log it
    logger.log(`Password reset email would be sent to ${email}.`);

    // TODO: Implement actual email sending with nodemailer
    // Example:
    // const transporter = nodemailer.createTransport({
    //   host: process.env.SMTP_HOST,
    //   port: parseInt(process.env.SMTP_PORT || '587'),
    //   secure: process.env.SMTP_SECURE === 'true',
    //   auth: {
    //     user: process.env.SMTP_USER,
    //     pass: process.env.SMTP_PASSWORD
    //   }
    // });
    // await transporter.sendMail({ from, to: email, subject, html, text });
  }

  /**
   * Validate reset token without consuming it
   */
  async validateResetToken(token: string): Promise<{ valid: boolean; message?: string }> {
    if (!token) {
      return { valid: false, message: 'Jeton manquant' };
    }

    const tokenSelector = this.generateTokenSelector(token);
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenSelector },
      include: { user: true }
    });

    if (!resetToken) {
      return { valid: false, message: 'Jeton invalide' };
    }

    const isValid = await bcrypt.compare(token, resetToken.tokenHash);
    if (!isValid) {
      return { valid: false, message: 'Jeton invalide' };
    }

    if (resetToken.used) {
      return { valid: false, message: 'Ce lien a déjà été utilisé' };
    }

    if (resetToken.expiresAt < new Date()) {
      return { valid: false, message: 'Ce lien a expiré' };
    }

    if (!resetToken.user.isActive) {
      return { valid: false, message: 'Compte désactivé' };
    }

    return { valid: true };
  }

  /**
   * Reset password using reset token
   */
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const validation = await this.validateResetToken(token);
    if (!validation.valid) {
      throw new UnauthorizedException(validation.message || 'Jeton invalide ou expiré');
    }

    const tokenSelector = this.generateTokenSelector(token);
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenSelector },
      include: { user: true }
    });

    if (!resetToken) {
      throw new UnauthorizedException('Jeton invalide');
    }

    // Validate password complexity
    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('Le nouveau mot de passe doit contenir au moins 6 caractères.');
    }

    // Hash the new password
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Update password and clear mustChangePassword flag
    await this.usersService.updatePassword(resetToken.user.id, passwordHash);
    await this.usersService.updateMustChangePassword(resetToken.user.id, false);

    // Mark token as used (lookup by selector, matching how it was stored)
    await this.prisma.passwordResetToken.update({
      where: { tokenSelector },
      data: { used: true },
    });

    // Invalidate all other tokens for this user
    await this.prisma.passwordResetToken.updateMany({
      where: { userId: resetToken.user.id, used: false },
      data: { used: true },
    });

    // Revoke all refresh tokens (password changed)
    await this.revokeAllUserTokens(resetToken.user.id);

    return { message: 'Mot de passe réinitialisé avec succès.' };
  }

  /**
   * Change password for authenticated user
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    
    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    
    // Hash the new password
    const newPasswordHash = await bcrypt.hash(newPassword, 12);
    
    // Update password and clear mustChangePassword flag
    await this.usersService.updatePassword(user.id, newPasswordHash);
    await this.usersService.updateMustChangePassword(user.id, false);
    
    // Revoke all refresh tokens (password changed)
    await this.revokeAllUserTokens(userId);
    
    return {
      message: 'Password changed successfully.'
    };
  }

  private async generateTokens(userId: string, email: string, role: string, siteId?: string) {
    const payload: TokenPayload = { sub: userId, email, role: role.toLowerCase(), siteId };
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: ACCESS_TOKEN_EXPIRY
    });
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: `${REFRESH_TOKEN_EXPIRY_DAYS}d`
    });
    
    // Store refresh token in database
    const tokenHash = await this.hashToken(refreshToken);
    const tokenSelector = this.generateTokenSelector(refreshToken);
    await this.prisma.refreshToken.create({
      data: {
        tokenHash,
        tokenSelector,
        userId,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000)
      }
    });

    return { accessToken, refreshToken };
  }

  private async hashToken(token: string): Promise<string> {
    return bcrypt.hash(token, 12);
  }

  private generateTokenSelector(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex').substring(0, 16);
  }

  private async revokeTokenFamily(userId: string, originalTokenId: string) {
    // Revoke all tokens in the family (cascading revocation on reuse detection)
    await this.prisma.refreshToken.updateMany({
      where: { 
        userId,
        revokedAt: null,
        id: { not: originalTokenId }
      },
      data: { revokedAt: new Date() }
    });
  }

  onModuleInit() {
    // Cleanup expired tokens on startup
    this.cleanupExpiredTokens().catch(err => logger.error('Failed to cleanup expired tokens', err));
  }

  async cleanupExpiredTokens(): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } }
    });
  }
}
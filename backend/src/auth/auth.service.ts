import { Injectable, UnauthorizedException, ConflictException, OnModuleInit, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto, UserRole } from './dto/register.dto';
import { TokenPayload } from './interfaces/token-payload.interface';

const RESET_TOKEN_EXPIRY_HOURS = 1;

// En production, utiliser Redis ou une table en BD pour stocker les tokens révoqués
// Pour l'instant, on utilise une Set en mémoire (perdue au redémarrage)
const revokedTokens = new Set<string>();

const logger = new Logger('AuthService');

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role);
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

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const user = await this.usersService.create({
      email: registerDto.email,
      password: registerDto.password,
      name: registerDto.name,
      role: registerDto.role || UserRole.AGENT
    });

    const tokens = await this.generateTokens(user.id, user.email, user.role);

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

  async refresh(refreshToken: string) {
    // Vérifier si le token a été révoqué
    if (this.isTokenRevoked(refreshToken)) {
      throw new UnauthorizedException('Refresh token revoked');
    }

    try {
      const payload = this.jwtService.verify<TokenPayload>(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'dev-secret'
      });

      const user = await this.usersService.findById(payload.sub);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or deactivated');
      }

      // Générer de nouveaux tokens (rotation)
      const tokens = await this.generateTokens(user.id, user.email, user.role);
      
      // Révoquer l'ancien refresh token (rotation de token)
      this.revokeToken(refreshToken);
      
      return tokens;
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(_userId: string) {
    // En production, on devrait supprimer le refresh token de la BD
    // Pour l'instant, on marque juste qu'il est révoqué
    // Note: Dans une vraie implémentation, il faudrait:
    // 1. Récupérer le refresh token de la requête
    // 2. Ajouter ce token à la liste des tokens révoqués
    // 3. Ou supprimer le token de la BD
    
    // Pour simplifier, on retourne juste un message
    // La vraie invalidation se fait côté client en supprimant le token
    return { message: 'Logged out successfully' };
  }

  /**
   * Vérifie si un refresh token a été révoqué
   */
  isTokenRevoked(token: string): boolean {
    return revokedTokens.has(token);
  }

  /**
   * Révoque un refresh token
   */
  revokeToken(token: string): void {
    revokedTokens.add(token);
  }

  /**
   * Nettoyage périodique des tokens expirés (appelé par cron ou au démarrage)
   */
  cleanupExpiredTokens(): void {
    // En production, implémenter la suppression des tokens expirés de la BD
    // Pour l'instant, rien à faire car on utilise une Set en mémoire
  }

  onModuleInit() {
    // Nettoyer les tokens au démarrage (en production, faire ça via un cron job)
    this.cleanupExpiredTokens();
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
   */
  async initiatePasswordReset(email: string): Promise<{ message: string }> {
    const user = await this.usersService.findByEmail(email);
    
    // Always return success to prevent email enumeration
    if (!user) {
      return { message: 'Si ce compte existe, un lien de réinitialisation a été envoyé.' };
    }

    // Generate secure random token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

    // Invalidate any existing unused tokens for this user
    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, used: false },
      data: { used: true }
    });

    // Create new reset token
    await this.prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt
      }
    });

    // Send password reset email
    await this.sendPasswordResetEmail(user.email, user.name, token);

    return { message: 'Si ce compte existe, un lien de réinitialisation a été envoyé.' };
  }

  /**
   * Send password reset email
   * In development, logs the reset link to console
   * In production, configure with nodemailer or other email service
   */
  private async sendPasswordResetEmail(email: string, name: string, token: string): Promise<void> {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const resetLink = `${frontendUrl}/reset-password?token=${token}`;
    
    // Check if email sending is enabled (configured via environment variables)
    const isEmailEnabled = process.env.SMTP_HOST || process.env.NODE_ENV === 'production';
    
    if (!isEmailEnabled) {
      // In development mode, log the reset link to console
      logger.log(`Password reset requested for ${email}. Reset link: ${resetLink}`);
      logger.warn('Email sending is disabled. Configure SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASSWORD to enable email sending.');
      return;
    }

    // In production, implement email sending here using nodemailer or similar
    // For now, we just log it
    logger.log(`Password reset email would be sent to ${email} with reset link: ${resetLink}`);
    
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

    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!resetToken) {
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

    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!resetToken) {
      throw new UnauthorizedException('Jeton invalide');
    }

    // Hash the new password
    const passwordHash = await bcrypt.hash(newPassword, 12);

    // Update password and clear mustChangePassword flag
    await this.usersService.updatePassword(resetToken.user.id, passwordHash);
    await this.usersService.updateMustChangePassword(resetToken.user.id, false);

    // Mark token as used
    await this.prisma.passwordResetToken.update({
      where: { token },
      data: { used: true },
    });

    // Invalidate all other tokens for this user
    await this.prisma.passwordResetToken.updateMany({
      where: { userId: resetToken.user.id, used: false },
      data: { used: true },
    });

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
    
    return {
      message: 'Password changed successfully.'
    };
  }

  private async generateTokens(userId: string, email: string, role: string) {
    const payload: TokenPayload = { sub: userId, email, role: role.toLowerCase() };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'dev-secret',
      expiresIn: '7d'
    });
    return { accessToken, refreshToken };
  }
}
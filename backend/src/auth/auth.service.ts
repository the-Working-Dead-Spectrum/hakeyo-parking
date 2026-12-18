import { Injectable, UnauthorizedException, ConflictException, OnModuleInit, NotFoundException, Logger } from '@nestjs/common';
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

  async logout(userId: string) {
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
    
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 28px;">HAKEYO - PARKING</h1>
  </div>
  <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #1f2937; margin-top: 0; font-size: 24px;">Réinitialisation de votre mot de passe</h2>
    <p style="color: #4b5563; font-size: 16px;">Bonjour <strong>${name}</strong>,</p>
    <p style="color: #4b5563; font-size: 16px;">Vous avez demandé la réinitialisation de votre mot de passe pour votre compte HAKEYO - Parking.</p>
    <p style="color: #4b5563; font-size: 16px;">Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${resetLink}" style="display: inline-block; background: #2563eb; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">Réinitialiser mon mot de passe</a>
    </div>
    <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
      Ce lien expire dans <strong>1 heure</strong> et ne peut être utilisé qu'une seule fois.
    </p>
    <p style="color: #6b7280; font-size: 14px;">
      Si vous n'avez pas demandé cette réinitialisation, ignorez cet email. Votre compte reste sécurisé.
    </p>
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
    <p style="color: #9ca3af; font-size: 12px; text-align: center;">
      Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br>
      <a href="${resetLink}" style="color: #2563eb; word-break: break-all;">${resetLink}</a>
    </p>
  </div>
  <div style="background: #f9fafb; padding: 20px; border-radius: 0 0 12px 12px; text-align: center; border: 1px solid #e5e7eb; border-top: none;">
    <p style="color: #9ca3af; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} HAKEYO - Parking. Tous droits réservés.</p>
  </div>
</body>
</html>
`;

    const text = `
Réinitialisation de votre mot de passe - HAKEYO - Parking

Bonjour ${name},

Vous avez demandé la réinitialisation de votre mot de passe.

Cliquez sur ce lien pour créer un nouveau mot de passe :
${resetLink}

Ce lien expire dans 1 heure et ne peut être utilisé qu'une seule fois.

Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.

HAKEYO - Parking
`;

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
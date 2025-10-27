
import { type Express, type RequestHandler } from 'express';
import { supabase, supabaseAdmin } from './supabase';
import { storage } from './storage';

export const requireAuth: RequestHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const token = authHeader.substring(7);
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    (req as any).user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Unauthorized' });
  }
};

export async function setupAuth(app: Express) {
  // Get current user
  app.get('/api/auth/user', requireAuth, async (req: any, res) => {
    try {
      const supabaseUser = req.user;
      const user = await storage.getUser(supabaseUser.id);
      
      if (!user) {
        // Create user if doesn't exist
        await storage.upsertUser({
          id: supabaseUser.id,
          email: supabaseUser.email,
          firstName: supabaseUser.user_metadata?.first_name || '',
          lastName: supabaseUser.user_metadata?.last_name || '',
          profileImageUrl: supabaseUser.user_metadata?.avatar_url || '',
        });
        const newUser = await storage.getUser(supabaseUser.id);
        return res.json(newUser);
      }
      
      res.json(user);
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ message: 'Failed to fetch user' });
    }
  });

  // Sign up
  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { email, password, firstName, lastName, referredByCode } = req.body;

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          }
        }
      });

      if (error) {
        return res.status(400).json({ message: error.message });
      }

      if (data.user) {
        const newUser = await storage.upsertUser({
          id: data.user.id,
          email: data.user.email,
          firstName,
          lastName,
          profileImageUrl: '',
          referredByCode,
        });

        // Send signup notification
        await storage.addNotification({
          userId: data.user.id,
          type: 'system',
          title: '🎉 Welcome to AgentHub!',
          message: `Hi ${firstName}! You've successfully signed up and received ₦1,000 welcome bonus. Start exploring our AI agents!`,
          isRead: false,
        });

        // If email confirmation is required, send notification
        if (!data.session) {
          await storage.addNotification({
            userId: data.user.id,
            type: 'system',
            title: '📧 Confirm Your Email',
            message: 'Please check your email and click the confirmation link to activate your account.',
            isRead: false,
          });
        }
      }

      res.json({ user: data.user, session: data.session });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({ message: 'Signup failed' });
    }
  });

  // Sign in
  app.post('/api/auth/signin', async (req, res) => {
    try {
      const { email, password } = req.body;

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return res.status(400).json({ message: error.message });
      }

      if (data.user) {
        // Process login rewards and tracking
        try {
          const loginResult = await storage.processLogin(data.user.id);
          
          // Send login notification
          await storage.addNotification({
            userId: data.user.id,
            type: 'system',
            title: '👋 Welcome Back!',
            message: `You've successfully logged in${loginResult.reward > 0 ? ` and earned ₦${loginResult.reward}!` : '.'}`,
            isRead: false,
          });
        } catch (loginError) {
          console.error('Login processing error:', loginError);
          // Don't fail the login if reward processing fails
        }
      }

      res.json({ user: data.user, session: data.session });
    } catch (error) {
      console.error('Signin error:', error);
      res.status(500).json({ message: 'Signin failed' });
    }
  });

  // Google OAuth
  app.post('/api/auth/google', async (req, res) => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${req.protocol}://${req.get('host')}/auth/callback`
        }
      });

      if (error) {
        return res.status(400).json({ message: error.message });
      }

      res.json({ url: data.url });
    } catch (error) {
      console.error('Google auth error:', error);
      res.status(500).json({ message: 'Google auth failed' });
    }
  });

  // Forgot password
  app.post('/api/auth/forgot-password', async (req, res) => {
    try {
      const { email } = req.body;

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${req.protocol}://${req.get('host')}/reset-password`
      });

      if (error) {
        return res.status(400).json({ message: error.message });
      }

      res.json({ message: 'Password reset email sent' });
    } catch (error) {
      console.error('Forgot password error:', error);
      res.status(500).json({ message: 'Failed to send reset email' });
    }
  });

  // Reset password
  app.post('/api/auth/reset-password', async (req, res) => {
    try {
      const { password } = req.body;
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const token = authHeader.substring(7);
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        return res.status(400).json({ message: error.message });
      }

      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error('Reset password error:', error);
      res.status(500).json({ message: 'Failed to reset password' });
    }
  });

  // Sign out
  app.post('/api/auth/signout', requireAuth, async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.substring(7);
      
      if (token) {
        await supabase.auth.signOut();
      }
      
      res.json({ message: 'Signed out successfully' });
    } catch (error) {
      console.error('Signout error:', error);
      res.status(500).json({ message: 'Signout failed' });
    }
  });

  // Logout (alias for signout)
  app.get('/api/logout', async (req, res) => {
    res.redirect('/');
  });
}

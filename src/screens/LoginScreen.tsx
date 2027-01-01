import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Image,
} from 'react-native';
import IconWrapper from '../components/IconWrapper';
import {GOOGLE_WEB_CLIENT_ID} from '../config/googleSignIn';
import {useAuth} from '../contexts/AuthContext';
import {alert} from '../utils/alert';
import {Colors, Radius} from '../utils/colors';
import {fontButton, fontDisplay, fontHeading, fontUI} from '../utils/fonts';
import {useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';

// Le bouton Google n'apparaît qu'une fois la connexion Google configurée
const GOOGLE_READY = !GOOGLE_WEB_CLIENT_ID.startsWith('REPLACE_ME');

const LoginScreen = () => {
  const {t} = useTranslation();
  const [role, setRole] = useState<'client' | 'restaurant'>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const {login, loginWithGoogle} = useAuth();
  const navigation = useNavigation<any>();
  const isCook = role === 'restaurant';

  const handleLogin = async () => {
    if (!email || !password) {
      alert(t('login.errorTitle'), t('login.fillAllFields'));
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password, isCook ? 'restaurant' : 'user');
      // Navigation handled by AppNavigator based on auth state
    } catch (error: any) {
      alert(t('login.loginErrorTitle'), error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      // Navigation handled by AppNavigator based on auth state
    } catch (error: any) {
      alert(t('login.loginErrorTitle'), error.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  const renderRole = (value: 'client' | 'restaurant', label: string) => {
    const active = role === value;
    return (
      <TouchableOpacity
        style={[styles.role, active && styles.roleActive]}
        onPress={() => setRole(value)}
        accessibilityRole="radio"
        accessibilityState={{checked: active}}
        activeOpacity={0.85}>
        <Text style={[styles.roleText, active && styles.roleTextActive]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}>
        <View style={styles.banner}>
          <View style={styles.bannerBrand}>
            <Image source={require('../assets/refonte/logo-creme.png')} style={styles.brandLogo} resizeMode="contain" />
          </View>
          <Image
            source={isCook ? require('../assets/refonte/jollof-poisson.jpg') : require('../assets/refonte/jollof-brochettes.jpg')}
            style={styles.bannerPhoto}
            resizeMode="cover"
          />
        </View>

        <View>
          <Text style={styles.title}>{t('login.title')}</Text>
          <Text style={styles.subtitle}>{isCook ? t('login.subtitleCook') : t('login.subtitle')}</Text>
        </View>

        <View style={styles.roles} accessibilityRole="radiogroup">
          {renderRole('client', t('signup.typeStep.clientTitle'))}
          {renderRole('restaurant', t('signup.typeStep.restaurantTitle'))}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>{t('login.emailPlaceholder')}</Text>
          <TextInput
            style={styles.input}
            accessibilityLabel={t('login.emailPlaceholder')}
            placeholder={t('signup.placeholders.email')}
            placeholderTextColor={Colors.textLight}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            textContentType="username"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>{t('login.passwordPlaceholder')}</Text>
            <TouchableOpacity
              hitSlop={{top: 12, bottom: 12, left: 12, right: 12}}
              onPress={() => navigation.navigate('ForgotPassword', {email: email.trim()})}>
              <Text style={styles.link}>{t('login.forgotPassword')}</Text>
            </TouchableOpacity>
          </View>
          <View>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              accessibilityLabel={t('login.passwordPlaceholder')}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              textContentType="password"
              autoComplete="password"
              autoCapitalize="none"
              returnKeyType="go"
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity style={styles.passwordToggle} onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.passwordToggleText}>{showPassword ? t('signup.hide') : t('signup.show')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}>
          <Text style={styles.buttonText}>{loading ? t('login.connecting') : t('login.submit')}</Text>
        </TouchableOpacity>

        {GOOGLE_READY && (
          <TouchableOpacity
            style={[styles.googleButton, googleLoading && styles.buttonDisabled]}
            onPress={handleGoogleLogin}
            disabled={googleLoading}
            activeOpacity={0.85}>
            <IconWrapper name="logo-google" size={20} color={Colors.text} />
            <Text style={styles.googleButtonText}>
              {googleLoading ? t('login.connecting') : t('login.continueWithGoogle')}
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.footer}>
          <View style={styles.signupRow}>
            <Text style={styles.footerText}>{t('login.noAccount')}</Text>
            <TouchableOpacity style={styles.footerLink} onPress={() => navigation.navigate('Signup', {accountType: role})}>
              <Text style={styles.link}>{isCook ? t('login.signupCook') : t('login.signup')}</Text>
            </TouchableOpacity>
          </View>
          {!isCook && (
            <TouchableOpacity style={styles.footerLink} onPress={() => navigation.navigate('MainTabs')}>
              <Text style={styles.guestText}>{t('login.continueAsGuest')}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 20,
  },
  banner: {
    flexDirection: 'row',
    height: 148,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.darkGreen,
  },
  bannerBrand: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLogo: {
    width: 104,
    height: 60,
  },
  bannerPhoto: {
    flex: 3,
    height: '100%',
  },
  title: {
    fontSize: 40,
    lineHeight: 45,
    letterSpacing: -0.6,
    fontFamily: fontDisplay,
    color: Colors.text,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 16,
    lineHeight: 23,
    fontFamily: fontUI,
    color: Colors.textLight,
  },
  roles: {
    flexDirection: 'row',
    gap: 6,
    padding: 6,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },
  role: {
    flex: 1,
    height: 48,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleActive: {
    backgroundColor: Colors.darkGreen,
  },
  roleText: {
    fontSize: 16,
    fontFamily: fontButton,
    color: Colors.textLight,
  },
  roleTextActive: {
    color: Colors.white,
  },
  field: {
    gap: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  label: {
    fontSize: 15,
    fontFamily: fontHeading,
    color: Colors.text,
  },
  link: {
    fontSize: 15,
    fontFamily: fontHeading,
    color: Colors.primary,
  },
  input: {
    height: 58,
    borderRadius: 18,
    paddingHorizontal: 20,
    backgroundColor: Colors.surface,
    fontSize: 16,
    fontFamily: fontUI,
    color: Colors.text,
  },
  passwordInput: {
    paddingRight: 116,
  },
  passwordToggle: {
    position: 'absolute',
    top: 7,
    right: 7,
    height: 44,
    borderRadius: 14,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  passwordToggleText: {
    fontSize: 14,
    fontFamily: fontButton,
    color: Colors.darkGreen,
  },
  button: {
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 17,
    fontFamily: fontButton,
    color: Colors.white,
  },
  googleButton: {
    flexDirection: 'row',
    gap: 10,
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  googleButtonText: {
    fontSize: 17,
    fontFamily: fontButton,
    color: Colors.text,
  },
  footer: {
    alignItems: 'center',
  },
  signupRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 15,
    fontFamily: fontUI,
    color: Colors.textLight,
  },
  footerLink: {
    minHeight: 44,
    justifyContent: 'center',
  },
  guestText: {
    fontSize: 15,
    fontFamily: fontHeading,
    color: Colors.darkGreen,
  },
});

export default LoginScreen;

import { Alert, StyleSheet, Text, TextInput, View, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import React, { useState, useCallback, useRef } from 'react';
import commonstyles from '@utils/commonstyles';
import { colors } from '@utils/colors';
import AppHeader from '@components/custumcomponents/AppHeader';
import CustomButton from '@components/buttons/CustomButton';
import spacing from '@utils/spacing';
import { moderateScale, wp, hp } from '@utils/responsive';
import CustomModal from '@components/modal/CustomModal';
import { useNavigation } from '@react-navigation/native';
import { HOME_ROUTES } from '@navigation/routes';
import { useGetdriverdatabyscanMutation } from '@app/redux/query/queryApi';
import { IconButton, Surface, Card, HelperText } from 'react-native-paper';

interface DriverData {
  driver_id: string;
  driver_name?: string;
  mobile_number?: string;
  status?: string;
}

export default function OnboardDriver() {
  const navigation = useNavigation<any>();
  const [visible, setVisible] = useState(false);
  const [userId, setUserId] = useState('');
  const [userIdError, setUserIdError] = useState('');
  const [getDriverDataByScan, { isLoading }] = useGetdriverdatabyscanMutation();
  const inputRef = useRef<TextInput>(null);

  const validateUserId = useCallback((id: string): boolean => {
    if (!id.trim()) {
      setUserIdError('User ID is required');
      return false;
    }
    if (id.trim().length < 3) {
      setUserIdError('User ID must be at least 3 characters');
      return false;
    }
    setUserIdError('');
    return true;
  }, []);

  const handleUserIdChange = useCallback((text: string) => {
    setUserId(text);
    if (userIdError) {
      validateUserId(text);
    }
  }, [userIdError, validateUserId]);

  const handleSubmit = useCallback(async () => {
    if (!validateUserId(userId)) {
      inputRef.current?.focus();
      return;
    }

    try {
      const response = await getDriverDataByScan({
        onboard_id: userId.trim(),
      }).unwrap();

      if (response?.status === '00') {
        const driverData: DriverData = response?.data?.[0];

          console.log(driverData)
        
        if (!driverData?.driver_id) {
          Alert.alert(
            'Driver Not Found',
            'No driver found with the provided User ID. Please check and try again.',
            [{ text: 'OK', onPress: () => inputRef.current?.focus() }]
          );
          return;
        }

        console.log('Driver Data Retrieved:', {
          driverId: driverData.driver_id,
          name: driverData.driver_name,
          status: driverData.status,
        });

        // Close modal and navigate
        setVisible(false);
        setUserId(''); 
        
        navigation.navigate(HOME_ROUTES.DRIVERINDEX, {
          scannedData: JSON.stringify({
            driver_id: driverData.driver_id,
            driver_name: driverData.driver_name,
            timestamp: new Date().toISOString(),
          }),
        });
      } else {
        Alert.alert(
          'Error',
          response?.message || 'Failed to fetch driver data. Please try again.'
        );
      }
    } catch (error: any) {
      console.error('Error fetching driver:', error);
      
      let errorMessage = 'An unexpected error occurred. Please try again.';
      
      if (error?.data?.message) {
        errorMessage = error.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      Alert.alert('Error', errorMessage);
    }
  }, [userId, validateUserId, getDriverDataByScan, navigation]);

  const handleQRCodeScan = useCallback(() => {
    navigation.navigate(HOME_ROUTES.DRIVERSCAN);
  }, [navigation]);

  const handleCloseModal = useCallback(() => {
    setVisible(false);
    setUserId('');
    setUserIdError('');
  }, []);

  const handleManualEntry = useCallback(() => {
    setVisible(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  }, []);

  return (
    <View style={[commonstyles.container, styles.container]}>
      <AppHeader title="Onboard Driver"  />

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Surface style={styles.content} elevation={2}>
          <Card style={styles.infoCard}>
            <Card.Content>
              <View style={styles.infoHeader}>
                <IconButton
                  icon="information"
                  size={24}
                  iconColor={colors.primary}
                  style={styles.infoIcon}
                />
                <Text style={styles.infoTitle}>Driver Onboarding</Text>
              </View>
              <Text style={styles.infoText}>
                Scan QR code or enter User ID to onboard a new driver to the system.
              </Text>
            </Card.Content>
          </Card>

          <View style={styles.buttonContainer}>
            <CustomButton
              onPress={handleQRCodeScan}
              title="Scan QR Code"
              style={styles.qrButton}
              textStyle={styles.buttonText}
              icon="qrcode-scan"
            />

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            <CustomButton
              onPress={handleManualEntry}
              title="Enter User ID"
              style={styles.userIdButton}
              textStyle={styles.userIdButtonText}
              icon="account-plus"
            />
          </View>
        </Surface>
      </ScrollView>

      <CustomModal 
        visible={visible} 
        onClose={handleCloseModal}
        animationType="slide"
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Enter User ID</Text>
              <IconButton
                icon="close"
                size={20}
                onPress={handleCloseModal}
                style={styles.closeIcon}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>User ID</Text>
              <TextInput
                ref={inputRef}
                placeholder="Enter User ID (e.g., DRV123)"
                value={userId}
                onChangeText={handleUserIdChange}
                style={[
                  styles.input,
                  userIdError && styles.inputError
                ]}
                placeholderTextColor="#999"
                autoCapitalize="characters"
                autoCorrect={false}
                editable={!isLoading}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
              {userIdError && (
                <HelperText type="error" visible={!!userIdError} style={styles.errorText}>
                  {userIdError}
                </HelperText>
              )}
            </View>

            <CustomButton
              title={isLoading ? 'Verifying...' : 'Submit'}
              onPress={handleSubmit}
              disabled={isLoading}
              style={styles.modalButton}
              textStyle={styles.modalButtonText}
            />
          </View>
        </KeyboardAvoidingView>
      </CustomModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background || '#F5F5F5',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
  },
  content: {
    padding: moderateScale(24),
    borderRadius: moderateScale(16),
    backgroundColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  infoCard: {
    marginBottom: hp(3),
    backgroundColor: colors.primary + '08',
    borderRadius: moderateScale(12),
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1),
  },
  infoIcon: {
    margin: 0,
    marginRight: wp(2),
  },
  infoTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: colors.primary,
  },
  infoText: {
    fontSize: moderateScale(14),
    color: '#666',
    lineHeight: moderateScale(20),
    marginLeft: wp(8),
  },
  buttonContainer: {
    marginTop: hp(1),
  },
  qrButton: {
    height: moderateScale(56),
    borderRadius: moderateScale(12),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(2),
  },
  userIdButton: {
    height: moderateScale(56),
    borderRadius: moderateScale(12),
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  userIdButtonText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: colors.primary,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: hp(2),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  dividerText: {
    marginHorizontal: wp(3),
    fontSize: moderateScale(12),
    color: '#999',
    fontWeight: '500',
  },
  modalContainer: {
    width: '100%',
  },
  modalContent: {
    width: '100%',
    padding: moderateScale(20),
    gap: spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1),
  },
  modalTitle: {
    fontSize: moderateScale(20),
    fontWeight: '700',
    color: colors.text,
  },
  closeIcon: {
    margin: 0,
  },
  inputContainer: {
    width: '100%',
    marginBottom: hp(1),
  },
  inputLabel: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: colors.text,
    marginBottom: hp(1),
  },
  input: {
    height: moderateScale(50),
    width: '100%',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: moderateScale(10),
    paddingHorizontal: spacing.md,
    fontSize: moderateScale(14),
    color: colors.text,
    backgroundColor: '#FFFFFF',
  },
  inputError: {
    borderColor: '#D32F2F',
    borderWidth: 1.5,
  },
  errorText: {
    marginTop: hp(0.5),
    fontSize: moderateScale(12),
    color: '#D32F2F',
  },
  modalButton: {
    height: moderateScale(50),
    borderRadius: moderateScale(10),
    marginTop: hp(2),
    backgroundColor: colors.primary,
  },
  modalButtonText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
});
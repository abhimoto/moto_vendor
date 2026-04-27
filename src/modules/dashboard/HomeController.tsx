import { Alert, StyleSheet, View } from 'react-native';
import React, { useEffect } from 'react';
import TemporaryDashboard from './TemporaryDashboard';
import Dashboard from './Dashboard';
import { useAppSelector } from '@app/hooks/hooks';

export default function HomeController() {
  const { kyc_verified,vehicle_verified, vendor_onboarded } =
    useAppSelector(state => state.auth);
  const onboardingCompleted = vendor_onboarded && kyc_verified && vehicle_verified;


  if (!onboardingCompleted) {
    return <TemporaryDashboard />;
  }

  return <Dashboard />;
}

const styles = StyleSheet.create({});

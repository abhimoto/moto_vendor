import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import CustomCard from '@components/cards/CustomCard';
import spacing from '@utils/spacing';
import { colors } from '@utils/colors';
import { normalizeFont } from '@utils/responsive';
import AppHeader from '@components/custumcomponents/AppHeader';
import { useRoute } from '@react-navigation/native';
import { verifiedvehicles } from '@utils/constants';
import CustomFlatList from '@components/custumcomponents/CustomFlatList';

type RouteParams = {
  vehicleno: string;
};

export default function VehicleDetailsCard() {
  const route = useRoute<any>();
  const vehicle = route.params?.vehicle;

  console.log('Vehicle Data:', vehicle);

  if (!vehicle) {
    return (
      <View style={styles.center}>
        <Text>Vehicle not found</Text>
      </View>
    );
  }

  const details = vehicle?.fullData?.vehicleDetails;

  if (!details) {
    return (
      <View style={styles.center}>
        <Text>No vehicle details available</Text>
      </View>
    );
  }

  return (
    <>
      <AppHeader title="Vehicle Details" />

      <CustomFlatList
        data={[details]} // ✅ use details
        contentContainerStyle={styles.container}
        renderItem={() => (
          <CustomCard style={styles.card}>
            {/* Vehicle Number */}
            <Text style={styles.vehicleNo}>
              Vehicle No : {details.registration_no}
            </Text>

            {/* Owner */}
            <View style={styles.row}>
              <Text style={styles.label}>Owner :</Text>
              <Text style={styles.value}>{details.owner_name}</Text>
            </View>

            {/* Body Type */}
            <View style={styles.row}>
              <Text style={styles.label}>Body Type :</Text>
              <Text style={styles.value}>{details.body_type}</Text>
            </View>

            {/* Manufacturer */}
            <View style={styles.row}>
              <Text style={styles.label}>Manufacturer :</Text>
              <Text style={styles.value}>{details.vehicle_manufacturer}</Text>
            </View>

            {/* Model */}
            <View style={styles.row}>
              <Text style={styles.label}>Model :</Text>
              <Text style={styles.value}>{details.maker_model}</Text>
            </View>

            {/* Fuel */}
            <View style={styles.row}>
              <Text style={styles.label}>Fuel :</Text>
              <Text style={styles.value}>{details.fuel_type}</Text>
            </View>

            {/* Weight */}
            <View style={styles.row}>
              <Text style={styles.label}>Gross Weight :</Text>
              <Text style={styles.value}>
                {details.vehicle_gross_weight} kg
              </Text>
            </View>

            {/* RC Status */}
            <View style={styles.row}>
              <Text style={styles.label}>RC Status :</Text>
              <Text style={styles.value}>{details.rc_status}</Text>
            </View>

            {/* Registration Date */}
            <View style={styles.row}>
              <Text style={styles.label}>Reg Date :</Text>
              <Text style={styles.value}>
                {details.registration_date?.split('T')[0]}
              </Text>
            </View>

            {/* Insurance */}
            <View style={styles.row}>
              <Text style={styles.label}>Insurance Upto :</Text>
              <Text style={styles.value}>
                {details.insurance_upto?.split('T')[0]}
              </Text>
            </View>

            {/* Permit */}
            <View style={styles.row}>
              <Text style={styles.label}>Permit :</Text>
              <Text style={styles.value}>{details.permit_type}</Text>
            </View>

            {/* Address */}
            <View style={styles.row}>
              <Text style={styles.label}>Address :</Text>
              <Text style={styles.value}>
                {details.present_address}
              </Text>
            </View>
          </CustomCard>
        )}
      />
    </>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    paddingBottom: spacing.lg,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: spacing.lg,
    padding: spacing.lg,
  },

  vehicleNo: {
    fontSize: normalizeFont(16),
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.lg,
  },

  row: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },

  label: {
    width: 100,
    fontSize: normalizeFont(14),
    fontWeight: '500',
  },

  value: {
    flex: 1,
    fontSize: normalizeFont(14),
    color: '#333',
  },

  imageTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    color: colors.primary,
    fontWeight: '600',
    fontSize: normalizeFont(14),
  },

  imageColumn: {
    width: '100%',
    gap: spacing.sm,
  },

  image: {
    width: '100%',
    height: 180,
    borderRadius: spacing.sm,
    resizeMode: 'cover',
    backgroundColor: '#eee',
  },

  noImage: {
    textAlign: 'center',
    color: '#999',
    marginTop: 10,
  },
});

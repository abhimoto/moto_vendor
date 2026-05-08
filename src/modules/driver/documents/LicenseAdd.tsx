import { Alert, StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import AppHeader from '@components/custumcomponents/AppHeader';
import LocalInput from '@components/Inputs/LocalInput';
import CustomButton from '@components/buttons/CustomButton';
import Custumtable from '@components/custumcomponents/table/Custumtable';
import { columns, formatDate, licensedata } from '@utils/constants';
import commonstyles from '@utils/commonstyles';
import spacing from '@utils/spacing';
import CustomDatePicker from '@components/datepicker/CustomDatePicker';
import { wp } from '@utils/responsive';
import { useNavigation, useRoute } from '@react-navigation/native';
import { HOME_ROUTES } from '@navigation/routes';
import { useLicenseverifyMutation } from '@app/redux/mutation/authApi';
import { useDriver_verificationMutation } from '@app/redux/mutation/authApi';
import { useSelector } from 'react-redux';
import { RootState } from '@app/redux';

export default function LicenseAdd() {
  const vendorid = useSelector((state: RootState) => state.auth.user?.id);
  const navigation = useNavigation<any>();
  const [isVerified, setIsVerified] = useState(false);
  const route = useRoute<any>();
  const driverData = route.params?.driverData;
  const driverid = route.params?.driverId;
  const licenseNo = driverData?.licenseNumber || '';
  const dobString = driverData?.dateofbirth; // string from API
  const driverName = driverData?.fullname || '';
  const driverAddress =
    `${driverData?.building || ''} ${driverData?.district || ''} ${driverData?.taluka || ''
      } ${driverData?.street || ''} ${driverData?.state || ''}`.trim();
  const parsedDOB = dobString ? new Date(dobString) : null;
  const [verifiedData, setVerifiedData] = useState<any>(null);
  const [values, setValues] = useState({
    licenseNo: licenseNo,
    dob: parsedDOB,
    name: '',
    address: '',
  });
  const [tableData, setTableData] = useState<any[]>([]);

  const createDriverPayload = (form: any, verifiedData: any) => {
    return {
      driver_id: driverid || null,
      vendorid: vendorid,
      driving_license_no: form.licenseNo || '',
      DOB: form.dob
        ? new Date(form.dob).toISOString().split('T')[0]
        : '',

      full_name: form.name || '',
      relatives_name: verifiedData?.relatives_name || '',

      address: form.address || '',

      issuing_rto_name: verifiedData?.issuing_rto_name || '',
      date_of_issue: verifiedData?.date_of_issue || '',

      nt_validity_from: verifiedData?.nt_validity_from || '',
      nt_validity_to: verifiedData?.nt_validity_to || '',

      t_validity_from: verifiedData?.t_validity_from || '',
      t_validity_to: verifiedData?.t_validity_to || '',

      status: verifiedData?.status || '',
      source: verifiedData?.source || '',

      onboarded_by: 'vendor',
    };
  };

  const handleChange = (key: string, value: any) => {
    setValues(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const [licenseverify,
    { isLoading }
  ] = useLicenseverifyMutation();

  const [driver_verification,
    { isLoading: isDriverVerificationLoading }
  ] = useDriver_verificationMutation();


  const handleSubmit = async () => {
    


    try {
      const payload = createDriverPayload(values, verifiedData);


      // ✅ Step 2: API Call
      const resp = await driver_verification(payload).unwrap();

    
      if (resp?.status === '00') {
        Alert.alert('Success', 'Driver onboarded successfully');
         navigation.reset({
          index: 0,
          routes: [
            {
              name: 'Dashboard',
              state: {
                routes: [
                  {
                    name: 'Home',
                    state: {
                      routes: [
                        {
                          name: 'HomeController',
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        });
        // navigation.replace(HOME_ROUTES.ADDDRIVER);
       
      } else {
        Alert.alert('Error', resp?.message || 'Something went wrong');
      }
    } catch (error) {
     
      Alert.alert('Error', 'Failed to onboard driver');
    }
  };

  // 🔹 Handle verify button
  const handleVerify = async () => {
    // if (isVerified) return;

    if (!values.licenseNo || !values.dob) {
      Alert.alert('Please enter license number and DOB');
      return;
    }
    try {
      const resp = await licenseverify({
        dl_number: values.licenseNo,
        dob: formatDate(values.dob),
      }).unwrap();
      if (resp?.status == '00') {
        const data = resp?.data;
        setVerifiedData(data);

        setValues(prev => ({
          ...prev,
          name: data?.name || '',
          address: data?.address || '',
        }));

        const formattedTable = (data?.cov_details || []).map(
          (item: any, index: number) => ({
            id: index.toString(),
            cov: item.cov,
            issueDate: item.issue_date,
            expiryDate: data?.nt_validity_to,
          }),
        );

        setTableData(formattedTable);
        setIsVerified(true);
      } else {
        console.log('License verification failed:', resp?.message || 'Unknown error');
        Alert.alert('Verification Failed', resp?.message || 'Unable to verify license');
      }

    } catch (error) {
      Alert.alert('Verification Failed', 'Failed to verify license');
      console.log('License verify error:', error);
    }
  };

  return (
    <View style={commonstyles.container}>
      {/* Header */}
      <AppHeader title="License Add" />

      {/* Form Section */}
      <View style={styles.section}>
        <LocalInput
          label="Enter License No"
          value={values.licenseNo}
          onChangeText={text => handleChange('licenseNo', text)}
          // editable={false}
        />

        <CustomDatePicker
          label="Enter DOB"
          value={values.dob} // ✅ Date object
          onChange={date => handleChange('dob', date)}
          // editable={false}
        />
        {/* <LocalInput
          label="Date of birth"
          value={values.dob}
          onChangeText={text => handleChange('dob', text)}
        /> */}

        <CustomButton
          title={
            isLoading
              ? 'Verifying...'
              : isVerified
                ? 'Verified'
                : 'Verify License'
          }
          style={styles.button}
          onPress={handleVerify}
          // disabled={isLoading || isVerified}
        />
      </View>

      {/* Info Section */}
      <View style={styles.section}>
        <Text style={[commonstyles.semiBold, styles.title]}>
          Information as per Driving License
        </Text>

        <LocalInput
          label="Enter Name"
          value={values.name}
          editable={false}
        //   onChangeText={text => handleChange('name', text)}
        />

        <LocalInput
          label="Enter Address"
          value={values.address}
          editable={false}

        //   onChangeText={text => handleChange('address', text)}
        />
      </View>

      {/* Table Section */}
      <View style={styles.tableContainer}>
        <Custumtable
          columns={columns}
          data={tableData}
          keyExtractor={item => item.id}
        />
      </View>
      <CustomButton
        title={isDriverVerificationLoading ? 'Submitting...' : 'Submit'}
        onPress={handleSubmit}
        // disabled={isDriverVerificationLoading}
        style={styles.submit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    gap: spacing.sm,
  },

  title: {
    marginBottom: spacing.sm,
  },

  button: {
    marginTop: spacing.sm,
  },

  tableContainer: {
    flex: 1,
    marginTop: spacing.md,
  },
  submit: {
    marginBottom: wp(10),
    marginHorizontal: spacing.lg,
  },
});

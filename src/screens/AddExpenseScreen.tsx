import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
  StatusBar,
} from 'react-native';
import { theme } from '../theme/theme';
import { 
  X, 
  Camera, 
  ShoppingBag,
  Tag,
  Check,
  Zap,
  ChevronLeft
} from 'lucide-react-native';
import api from '../api/client';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

const CATEGORIES = ['Travel', 'Food', 'Supplies', 'Utilities', 'Other'];

const AddExpenseScreen = ({ navigation }: any) => {
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);

  const handleScan = async () => {
    const options: any = {
      mediaType: 'photo',
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
    };

    Alert.alert('AI Receipt Scan', 'How would you like to capture the receipt?', [
      { text: 'Take Photo', onPress: () => capturePhoto(options) },
      { text: 'Choose from Gallery', onPress: () => pickImage(options) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const capturePhoto = (options: any) => {
    launchCamera(options, (response) => {
      if (response.didCancel) return;
      if (response.assets?.[0]?.uri) {
        processReceipt(response.assets[0].uri);
      }
    });
  };

  const pickImage = (options: any) => {
    launchImageLibrary(options, (response) => {
      if (response.didCancel) return;
      if (response.assets?.[0]?.uri) {
        processReceipt(response.assets[0].uri);
      }
    });
  };

  const processReceipt = (uri: string) => {
    setReceiptImage(uri);
    setScanning(true);

    // Simulate AI Extraction logic (2.5s delay)
    setTimeout(() => {
      const mockResults = [
        { merchant: 'Starbucks', amount: '12.50', category: 'Food' },
        { merchant: 'Apple Store', amount: '1200.00', category: 'Supplies' },
        { merchant: 'Uber', amount: '24.00', category: 'Travel' },
        { merchant: 'Shell Gas', amount: '45.75', category: 'Travel' }
      ];
      
      const randomResult = mockResults[Math.floor(Math.random() * mockResults.length)];
      
      setMerchant(randomResult.merchant);
      setAmount(randomResult.amount);
      setCategory(randomResult.category);
      setScanning(false);
      
      Alert.alert('Magic Scan Complete!', `We've extracted $${randomResult.amount} from ${randomResult.merchant}`);
    }, 2500);
  };

  const handleSave = async () => {
    if (!amount || !merchant) {
      Alert.alert('Missing Info', 'Please provide at least the amount and merchant name.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/expenses', {
        amount: parseFloat(amount),
        merchant,
        category,
        description,
        receiptUrl: receiptImage || '',
      });
      
      Alert.alert('Expense Logged', 'Your expense has been submitted for approval.', [
        { text: 'Done', onPress: () => navigation.navigate('Dashboard') }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to save expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Modern Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ChevronLeft size={28} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Expense</Text>
          <TouchableOpacity 
            style={styles.saveBtn} 
            onPress={handleSave}
            disabled={loading || scanning}
          >
            {loading ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : (
              <Check size={28} color={theme.colors.primary} />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* AI Scan Action */}
          {scanning ? (
            <View style={styles.scanningCard}>
              <ActivityIndicator color="#FFF" size="large" style={{ marginBottom: 16 }} />
              <Text style={styles.scanningTitle}>Analyzing Receipt...</Text>
              <Text style={styles.scanningSubtitle}>Our AI is extracting the merchant and amount</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.scanAction} onPress={handleScan}>
              {receiptImage ? (
                <Image source={{ uri: receiptImage }} style={styles.receiptPreview} />
              ) : (
                <View style={styles.scanZapIcon}>
                  <Zap size={24} color="#FFF" fill="#FFF" />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.scanActionTitle}>{receiptImage ? 'Receipt Captured' : 'Scan with Magic AI'}</Text>
                <Text style={styles.scanActionSub}>{receiptImage ? 'Tap to retake or change' : 'Instantly extract data from photo'}</Text>
              </View>
            </TouchableOpacity>
          )}

          <View style={styles.formCard}>
            {/* Amount Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Amount</Text>
              <View style={styles.amountInputRow}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.amountInput}
                  placeholder="0.00"
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  placeholderTextColor={theme.colors.textMuted}
                />
              </View>
            </View>

            {/* Merchant Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Merchant</Text>
              <View style={styles.modernInputContainer}>
                <ShoppingBag size={20} color={theme.colors.primary} style={styles.fieldIcon} />
                <TextInput
                  style={styles.modernInput}
                  placeholder="e.g. Starbucks, Uber, etc."
                  value={merchant}
                  onChangeText={setMerchant}
                  placeholderTextColor={theme.colors.textMuted}
                />
              </View>
            </View>

            {/* Category Selection */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.catChip,
                      category === cat && styles.catChipActive
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[
                      styles.catChipText,
                      category === cat && styles.catChipTextActive
                    ]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Description Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Note (Optional)</Text>
              <View style={[styles.modernInputContainer, styles.textAreaContainer]}>
                <Tag size={20} color={theme.colors.primary} style={[styles.fieldIcon, { marginTop: 14 }]} />
                <TextInput
                  style={[styles.modernInput, styles.textArea]}
                  placeholder="What was this expense for?"
                  multiline
                  numberOfLines={3}
                  value={description}
                  onChangeText={setDescription}
                  placeholderTextColor={theme.colors.textMuted}
                />
              </View>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.primaryAction, (loading || scanning) && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={loading || scanning}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.primaryActionText}>Submit Expense</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backBtn: {
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.text,
  },
  saveBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  scanningCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
    ...theme.shadows.medium,
  },
  scanningTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  scanningSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    textAlign: 'center',
  },
  scanAction: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: theme.colors.primary + '20',
    borderStyle: 'dashed',
  },
  scanZapIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  receiptPreview: {
    width: 52,
    height: 52,
    borderRadius: 16,
    marginRight: 16,
  },
  scanActionTitle: {
    color: theme.colors.primary,
    fontSize: 17,
    fontWeight: '800',
  },
  scanActionSub: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 4,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary + '30',
    paddingBottom: 8,
  },
  currencySymbol: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.colors.text,
    marginRight: 8,
  },
  amountInput: {
    fontSize: 42,
    fontWeight: '800',
    color: theme.colors.primary,
    flex: 1,
    padding: 0,
  },
  modernInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  fieldIcon: {
    marginRight: 12,
  },
  modernInput: {
    flex: 1,
    height: 56,
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  catChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  catChipText: {
    color: theme.colors.textSecondary,
    fontWeight: '700',
    fontSize: 14,
  },
  catChipTextActive: {
    color: '#FFF',
  },
  textAreaContainer: {
    alignItems: 'flex-start',
    height: 120,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 16,
  },
  primaryAction: {
    backgroundColor: theme.colors.primary,
    height: 64,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    ...theme.shadows.medium,
  },
  primaryActionText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
});

export default AddExpenseScreen;

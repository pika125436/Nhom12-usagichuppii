import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';

const API_URL = 'http://192.168.1.15:3000';

export default function CartScreen() {
  const { user, token } = useAuth();
  const {
    cart,
    updateQuantity,
    setExactQuantity,
    normalizeQuantity,
    removeFromCart,
    clearCart,
    totalAmount,
  } = useCart();

  const [submitting, setSubmitting] = useState(false);

  const submitOrder = async () => {
    if (!user || !token) {
      Alert.alert('Yêu cầu đăng nhập', 'Bạn cần đăng nhập để đặt hàng và lưu lịch sử mua.', [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Đăng nhập', onPress: () => router.push('/auth') },
      ]);
      return;
    }

    setSubmitting(true);
    try {
      const payloadItems = cart.map((item) => ({
        _id: item._id,
        watchId: item._id || item.id,
        name: item.name,
        price: Number(item.price || 0),
        quantity: Math.max(1, Number(item.quantity) || 1),
        imageUrl:
          typeof item.imageUrl === 'string'
            ? item.imageUrl
            : typeof item.image === 'string'
            ? item.image
            : '',
      }));

      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: payloadItems }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Không thể tạo đơn hàng.');
      }

      clearCart();
      Alert.alert(
        'Đặt hàng thành công',
        'Đơn hàng đã được lưu và tồn kho đã được cập nhật.',
        [
          { text: 'Xem lịch sử', onPress: () => router.push('/orders') },
          { text: 'Đóng', onPress: () => router.back() },
        ]
      );
    } catch (error) {
      Alert.alert('Không thể đặt hàng', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0 || submitting) return;
    Alert.alert(
      'Xác nhận đặt hàng',
      `Tổng thanh toán: ${totalAmount.toLocaleString('vi-VN')}đ`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đặt hàng',
          onPress: submitOrder,
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const itemKey = item._id || item.id;
    const imgSource =
      item.cartImage ||
      (item.imageUrl && item.imageUrl.startsWith('http')
        ? { uri: item.imageUrl }
        : item.image && typeof item.image === 'string' && item.image.startsWith('http')
        ? { uri: item.image }
        : item.image && typeof item.image !== 'string'
        ? item.image
        : { uri: 'https://via.placeholder.com/80' });

    return (
      <View style={styles.card}>
        <Image source={imgSource} style={styles.image} />

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.price}>
            {(item.price || 0).toLocaleString('vi-VN')}đ
          </Text>

          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => updateQuantity(itemKey, -1)}
              disabled={submitting}
            >
              <Text style={styles.qtyBtnText}>-</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.qtyInput}
              keyboardType="number-pad"
              value={String(item.quantity ?? 1)}
              onChangeText={(text) => setExactQuantity(itemKey, text)}
              onBlur={() => normalizeQuantity(itemKey)}
              maxLength={4}
              selectTextOnFocus
              editable={!submitting}
            />

            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => updateQuantity(itemKey, 1)}
              disabled={submitting}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => removeFromCart(itemKey)}
          disabled={submitting}
        >
          <Text style={styles.deleteText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>GIỎ HÀNG</Text>
        <TouchableOpacity onPress={() => router.push('/orders')}>
          <Text style={styles.historyText}>Lịch sử</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cart}
        keyExtractor={(item, index) => String(item._id || item.id || index)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Giỏ hàng đang trống</Text>
        }
      />

      {cart.length > 0 && (
        <View style={styles.footer}>
          <View>
            <Text style={styles.totalLabel}>Tổng cộng:</Text>
            <Text style={styles.totalPrice}>
              {totalAmount.toLocaleString('vi-VN')}đ
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.checkoutBtn, submitting && { opacity: 0.7 }]}
            onPress={handleCheckout}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.checkoutText}>Đặt hàng</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backText: {
    fontSize: 16,
    color: '#d63384',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d63384',
  },
  historyText: {
    fontSize: 15,
    color: '#d63384',
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 60,
    fontSize: 16,
    color: '#888',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: '#eee',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  price: {
    fontSize: 15,
    fontWeight: '600',
    color: '#d63384',
    marginVertical: 4,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#f1f3f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  qtyBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  qtyInput: {
    width: 48,
    height: 32,
    marginHorizontal: 8,
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
    paddingVertical: 0,
    backgroundColor: '#fff',
  },
  deleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  deleteText: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: {
    fontSize: 14,
    color: '#666',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d63384',
  },
  checkoutBtn: {
    backgroundColor: '#d63384',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 10,
  },
  checkoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
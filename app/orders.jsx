import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

const API_URL = 'http://192.168.1.15:3000';

export default function OrdersHistoryScreen() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    if (!user || !token) {
      setOrders([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/orders/my-orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setOrders(data);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.error('Lỗi tải lịch sử đơn hàng:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? String(iso)
      : d.toLocaleString('vi-VN', { hour12: false });
  };

  const renderOrder = ({ item }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderTop}>
        <Text style={styles.orderId}>Mã đơn: #{String(item._id).slice(-6).toUpperCase()}</Text>
        <Text style={styles.statusBadge}>{item.status || 'Đã đặt hàng'}</Text>
      </View>

      <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>

      <View style={styles.itemsBox}>
        {(item.items || []).map((prod, idx) => (
          <View key={idx} style={styles.prodRow}>
            <Text style={styles.prodName} numberOfLines={1}>
              {prod.name} × {prod.quantity}
            </Text>
            <Text style={styles.prodPrice}>
              {Number((prod.price || 0) * (prod.quantity || 1)).toLocaleString('vi-VN')}đ
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.orderBottom}>
        <Text style={styles.totalLabel}>Tổng thanh toán</Text>
        <Text style={styles.totalValue}>
          {Number(item.totalAmount || 0).toLocaleString('vi-VN')}đ
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>LỊCH SỬ MUA HÀNG</Text>
        <View style={{ width: 60 }} />
      </View>

      {!user ? (
        <View style={styles.centerBox}>
          <Text style={styles.emptyText}>Vui lòng đăng nhập để xem lịch sử đơn hàng.</Text>
          <TouchableOpacity style={styles.loginBtn} onPress={() => router.push('/auth')}>
            <Text style={styles.loginBtnText}>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      ) : loading && orders.length === 0 ? (
        <ActivityIndicator size="large" color="#d63384" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item._id)}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={loadOrders} />}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8f9fa' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backText: { fontSize: 16, color: '#d63384', fontWeight: '500' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#d63384' },
  listContent: { padding: 16, paddingBottom: 40 },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: { fontSize: 15, fontWeight: 'bold', color: '#222' },
  statusBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#198754',
    backgroundColor: '#e9f7ef',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  dateText: { fontSize: 12, color: '#777', marginTop: 4, marginBottom: 10 },
  itemsBox: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f1f1f1',
    paddingVertical: 8,
    gap: 6,
  },
  prodRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  prodName: { flex: 1, fontSize: 14, color: '#333', marginRight: 8 },
  prodPrice: { fontSize: 14, fontWeight: '600', color: '#444' },
  orderBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  totalLabel: { fontSize: 14, color: '#666' },
  totalValue: { fontSize: 17, fontWeight: 'bold', color: '#d63384' },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { textAlign: 'center', marginTop: 40, fontSize: 15, color: '#888' },
  loginBtn: {
    marginTop: 14,
    backgroundColor: '#d63384',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 8,
  },
  loginBtnText: { color: '#fff', fontWeight: 'bold' },
});
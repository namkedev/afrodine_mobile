import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {alert} from '../../utils/alert';
import TopBar from '../../components/TopBar';
import IconWrapper from '../../components/IconWrapper';
import {Colors, Radius} from '../../utils/colors';
import {fontButton, fontDisplayMedium} from '../../utils/fonts';
import {
  getManagementPromotions,
  deleteManagementPromotion,
  getManagementPromotionStats,
  type ManagementPromotion,
  type PromotionStats,
} from '../../services/restaurantManagement';
import ConfirmModal from '../../components/ConfirmModal';
import {formatAxiosError} from '../../utils/formatApiError';

const PromotionsManagementScreen = ({navigation}: any) => {
  const {t} = useTranslation();
  const STATUS_LABELS: Record<string, string> = {
    draft: t('restaurantPromotionsManagement.status.draft'),
    active: t('restaurantPromotionsManagement.status.active'),
    paused: t('restaurantPromotionsManagement.status.paused'),
    expired: t('restaurantPromotionsManagement.status.expired'),
    cancelled: t('restaurantPromotionsManagement.status.cancelled'),
  };
  const [promotions, setPromotions] = useState<ManagementPromotion[]>([]);
  const [stats, setStats] = useState<PromotionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ManagementPromotion | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [list, statsRes] = await Promise.all([
        getManagementPromotions(),
        getManagementPromotionStats(),
      ]);
      setPromotions(list);
      setStats(statsRes ?? null);
    } catch {
      setPromotions([]);
      setStats(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => load(true);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleteTarget(null);
    try {
      await deleteManagementPromotion(id);
      setPromotions((prev) => prev.filter((p) => p.id !== id));
      alert(t('restaurantPromotionsManagement.successTitle'), t('restaurantPromotionsManagement.deletedMessage'));
    } catch (e: any) {
      alert(t('restaurantPromotionsManagement.errorTitle'), formatAxiosError(e, t('restaurantPromotionsManagement.deleteError')));
    }
  };

  const statusLabel = (s?: string) => (s ? STATUS_LABELS[s] ?? s : '—');

  if (loading) {
    return (
      <View style={styles.container}>
        <TopBar
          navigation={navigation}
          title={t('restaurantPromotionsManagement.title')}
          showBackButton
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.darkGreen} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TopBar
        navigation={navigation}
        title={t('restaurantPromotionsManagement.title')}
        showBackButton
        onBackPress={() => navigation.goBack()}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('PromotionForm', {promotion: undefined})}
          activeOpacity={0.8}>
          <IconWrapper name="add-circle-outline" size={24} color={Colors.text} />
          <Text style={styles.addButtonText}>{t('restaurantPromotionsManagement.newPromotion')}</Text>
        </TouchableOpacity>
      </TopBar>
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.darkGreen]} />
        }>
        {stats && (stats.total_promotions != null || stats.active_promotions != null) && (
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.total_promotions ?? 0}</Text>
              <Text style={styles.statLabel}>{t('restaurantPromotionsManagement.statTotal')}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.active_promotions ?? 0}</Text>
              <Text style={styles.statLabel}>{t('restaurantPromotionsManagement.statActive')}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.total_uses ?? 0}</Text>
              <Text style={styles.statLabel}>{t('restaurantPromotionsManagement.statUses')}</Text>
            </View>
          </View>
        )}


        {promotions.length === 0 ? (
          <View style={styles.empty}>
            <IconWrapper name="pricetag-outline" size={56} color={Colors.textLight} />
            <Text style={styles.emptyTitle}>{t('restaurantPromotionsManagement.noPromotions')}</Text>
            <Text style={styles.emptyText}>
              {t('restaurantPromotionsManagement.noPromotionsSubtitle')}
            </Text>
          </View>
        ) : (
          promotions.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={styles.card}
              onPress={() => navigation.navigate('PromotionForm', {promotion: p})}
              activeOpacity={0.8}>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{p.title}</Text>
                {p.description ? (
                  <Text style={styles.cardDesc} numberOfLines={2}>
                    {p.description}
                  </Text>
                ) : null}
                <View style={styles.cardMeta}>
                  <Text style={styles.statusBadge}>{statusLabel(p.status)}</Text>
                  {p.final_price_display != null && (
                    <Text style={styles.cardPrice}>{p.final_price_display}</Text>
                  )}
                  {p.discount_display != null && (
                    <Text style={styles.discountBadge}>{p.discount_display}</Text>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => setDeleteTarget(p)}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <IconWrapper name="trash-outline" size={22} color={Colors.error} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <ConfirmModal
        visible={deleteTarget != null}
        title={t('restaurantPromotionsManagement.deleteTitle')}
        message={t('restaurantPromotionsManagement.deleteMessage', {title: deleteTarget?.title})}
        confirmLabel={t('restaurantPromotionsManagement.deleteConfirm')}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        variant="danger"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundLight,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    color: Colors.darkGreen,
    fontFamily: fontDisplayMedium,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    backgroundColor: Colors.mustard,
    paddingHorizontal: 20,
    borderRadius: Radius.pill,
  },
  addButtonText: {
    color: Colors.text,
    fontSize: 17,
    fontFamily: fontButton,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 19,
    color: Colors.text,
    marginTop: 12,
    fontFamily: fontButton,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textLight,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  cardBody: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 19,
    color: Colors.text,
    fontFamily: fontDisplayMedium,
  },
  cardDesc: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 4,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  statusBadge: {
    fontSize: 13,
    color: Colors.darkGreen,
    fontFamily: fontButton,
  },
  cardPrice: {
    fontSize: 14,
    color: Colors.text,
  },
  discountBadge: {
    fontSize: 13,
    color: Colors.error,
    fontFamily: fontButton,
  },
  deleteBtn: {
    padding: 8,
  },
});

export default PromotionsManagementScreen;

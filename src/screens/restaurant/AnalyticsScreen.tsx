import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import TopBar from '../../components/TopBar';
import IconWrapper from '../../components/IconWrapper';
import {Colors, Radius} from '../../utils/colors';
import {secondaryFont, fontButton, fontDisplayMedium} from '../../utils/fonts';
import {
  getRestaurantAnalytics,
  getRevenueAnalytics,
  getOrdersAnalytics,
  getDashboardStats,
  type RestaurantAnalytics,
  type RevenueDataPoint,
  type OrdersDataPoint,
} from '../../services/restaurantManagement';

const CHART_HEIGHT = 160;
const BAR_MAX_HEIGHT = 120;

function formatDateLabel(dateStr: string, dayLabels: string[]): string {
  try {
    const d = new Date(dateStr);
    const day = dayLabels[d.getDay()] ?? '?';
    const num = d.getDate();
    return `${day} ${num}`;
  } catch {
    return dateStr.slice(0, 10);
  }
}

function BarChart<T extends { date: string }>({
  data,
  valueKey,
  labelFormat,
  color = Colors.darkGreen,
  title,
  dayLabels,
}: {
  data: T[];
  valueKey: keyof T & string;
  labelFormat: (v: number) => string;
  color?: string;
  title: string;
  dayLabels: string[];
}) {
  const values = data.map((d) => Number((d as Record<string, unknown>)[valueKey]) || 0);
  const max = Math.max(...values, 1);
  const width = Dimensions.get('window').width - 32 - 32;
  const barWidth = data.length > 0 ? (width / data.length) * 0.6 : 24;
  const gap = data.length > 0 ? (width / data.length) * 0.4 : 8;

  return (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      <View style={styles.chartContainer}>
        <View style={styles.barRow}>
          {data.map((point) => {
            const v = Number((point as Record<string, unknown>)[valueKey]) || 0;
            const h = max > 0 ? (v / max) * BAR_MAX_HEIGHT : 0;
            return (
              <View key={point.date} style={[styles.barWrapper, { flex: 1 }]}>
                <View
                  style={[
                    styles.bar,
                    {
                      width: barWidth,
                      height: Math.max(h, 4),
                      backgroundColor: color,
                    },
                  ]}
                />
                <Text style={styles.barValue} numberOfLines={1}>
                  {labelFormat(v)}
                </Text>
                <Text style={styles.barLabel} numberOfLines={1}>
                  {formatDateLabel(point.date, dayLabels)}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

function TopDishesChart({
  items,
  valueKey,
  title,
  labelFormat,
  barColor = Colors.olive,
}: {
  items: { id: number; name: string; orders?: number; revenue?: number }[];
  valueKey: 'orders' | 'revenue';
  title: string;
  labelFormat: (v: number) => string;
  barColor?: string;
}) {
  const values = items.map((i) => (valueKey === 'orders' ? (i.orders ?? 0) : (i.revenue ?? 0)));
  const max = Math.max(...values, 1);
  const maxWidth = 140;

  return (
    <View style={styles.topDishesCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      {items.slice(0, 6).map((item) => {
        const v = valueKey === 'orders' ? (item.orders ?? 0) : (item.revenue ?? 0);
        const w = max > 0 ? (v / max) * maxWidth : 0;
        return (
          <View key={item.id} style={styles.topDishesRow}>
            <Text style={styles.topDishesLabel} numberOfLines={1}>{item.name}</Text>
            <View style={styles.topDishesBarBg}>
              <View style={[styles.topDishesBar, { width: Math.max(w, 6), backgroundColor: barColor }]} />
            </View>
            <Text style={styles.topDishesValue}>{labelFormat(v)}</Text>
          </View>
        );
      })}
    </View>
  );
}

function RevenueShareChart({
  items,
  title,
}: {
  items: { id: number; name: string; revenue?: number }[];
  title: string;
}) {
  const total = items.reduce((s, i) => s + (i.revenue ?? 0), 0);
  const top5 = items.slice(0, 5).filter((i) => (i.revenue ?? 0) > 0);
  if (top5.length === 0 || total <= 0) return null;

  return (
    <View style={styles.topDishesCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      {top5.map((item) => {
        const v = item.revenue ?? 0;
        const pct = total > 0 ? (v / total) * 100 : 0;
        const w = Math.max((pct / 100) * 140, 4);
        return (
          <View key={item.id} style={styles.topDishesRow}>
            <Text style={styles.topDishesLabel} numberOfLines={1}>{item.name}</Text>
            <View style={styles.topDishesBarBg}>
              <View style={[styles.topDishesBar, { width: w, backgroundColor: Colors.darkGreen }]} />
            </View>
            <Text style={styles.topDishesValue}>{pct.toFixed(0)}%</Text>
          </View>
        );
      })}
    </View>
  );
}

function CombinedBarChart({
  revenueData,
  ordersData,
  title,
  revenueLegend,
  ordersLegend,
  dayLabels,
}: {
  revenueData: RevenueDataPoint[];
  ordersData: OrdersDataPoint[];
  title: string;
  revenueLegend: string;
  ordersLegend: string;
  dayLabels: string[];
}) {
  const days = revenueData.length > 0 ? revenueData.map((d) => d.date) : ordersData.map((d) => d.date);
  if (days.length === 0) return null;
  const revenues = days.map((d) => revenueData.find((r) => r.date === d)?.revenue ?? 0);
  const orders = days.map((d) => ordersData.find((o) => o.date === d)?.orders ?? 0);
  const maxR = Math.max(...revenues, 1);
  const maxO = Math.max(...orders, 1);
  const width = Dimensions.get('window').width - 32 - 32;
  const barW = days.length > 0 ? (width / days.length) * 0.25 : 12;
  const gap = days.length > 0 ? (width / days.length) * 0.1 : 4;

  return (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      <View style={styles.legendRow}>
        <View style={[styles.legendDot, { backgroundColor: Colors.darkGreen }]} />
        <Text style={styles.legendText}>{revenueLegend}</Text>
        <View style={[styles.legendDot, { backgroundColor: Colors.olive }]} />
        <Text style={styles.legendText}>{ordersLegend}</Text>
      </View>
      <View style={[styles.chartContainer, { height: CHART_HEIGHT }]}>
        <View style={styles.barRow}>
          {days.map((date, i) => (
            <View key={date} style={[styles.combinedBarWrap, { width: barW * 2 + gap + 8 }]}>
              <View style={styles.combinedBarGroup}>
                <View
                  style={[
                    styles.bar,
                    {
                      width: barW,
                      height: Math.max((revenues[i] / maxR) * BAR_MAX_HEIGHT, 4),
                      backgroundColor: Colors.darkGreen,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.bar,
                    {
                      width: barW,
                      height: Math.max((orders[i] / maxO) * BAR_MAX_HEIGHT, 4),
                      backgroundColor: Colors.olive,
                    },
                  ]}
                />
              </View>
              <Text style={styles.barLabel} numberOfLines={1}>{formatDateLabel(date, dayLabels)}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const RestaurantAnalyticsScreen = ({navigation}: any) => {
  const {t} = useTranslation();
  const dayLabels = t('restaurantAnalytics.dayLabels', {returnObjects: true}) as string[];
  const [analytics, setAnalytics] = useState<RestaurantAnalytics | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueDataPoint[]>([]);
  const [ordersData, setOrdersData] = useState<OrdersDataPoint[]>([]);
  const [topDishes, setTopDishes] = useState<{ id: number; name: string; orders?: number; revenue?: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [analyticsRes, revenueRes, ordersRes, statsRes] = await Promise.all([
        getRestaurantAnalytics(),
        getRevenueAnalytics('7d'),
        getOrdersAnalytics('7d'),
        getDashboardStats(),
      ]);
      const analyticsValid = analyticsRes && typeof analyticsRes === 'object' && !('error' in analyticsRes);
      const statsValid = statsRes && typeof statsRes === 'object' && !('error' in statsRes);
      setAnalytics(analyticsValid ? analyticsRes : {});
      setRevenueData(Array.isArray(revenueRes) ? revenueRes : []);
      setOrdersData(Array.isArray(ordersRes) ? ordersRes : []);
      setTopDishes(statsValid && statsRes?.top_dishes ? statsRes.top_dishes : []);
    } catch (e) {
      setAnalytics({});
      setRevenueData([]);
      setOrdersData([]);
      setTopDishes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <TopBar navigation={navigation} title={t('restaurantAnalytics.title')} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.darkGreen} />
        </View>
      </View>
    );
  }

  const todayOrders = analytics?.todayOrders ?? 0;
  const ordersChange = analytics?.ordersChange ?? '—';
  const todayRevenue = analytics?.todayRevenue ?? 0;
  const revenueChange = analytics?.revenueChange ?? '—';
  const uniqueCustomers = analytics?.uniqueCustomers ?? 0;
  const customersChange = analytics?.customersChange ?? '—';
  const averageOrder = analytics?.averageOrder ?? 0;
  const averageOrderChange = analytics?.averageOrderChange ?? '—';

  // Données 7 jours pour afficher les graphiques même sans données (valeurs à 0)
  const revenueChartData =
    revenueData.length > 0
      ? revenueData
      : Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return { date: d.toISOString().slice(0, 10), revenue: 0 };
        });
  const ordersChartData =
    ordersData.length > 0
      ? ordersData
      : Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return { date: d.toISOString().slice(0, 10), orders: 0 };
        });

  return (
    <View style={styles.container}>
      <TopBar navigation={navigation} title={t('restaurantAnalytics.title')} />
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.darkGreen]} />
        }>
        <View style={styles.tiles}>
          {[
            {icon: 'wallet-outline', label: t('restaurantAnalytics.revenueToday'), value: `${todayRevenue.toFixed(2)} €`, change: revenueChange, color: Colors.sun},
            {icon: 'receipt-outline', label: t('restaurantAnalytics.ordersToday'), value: String(todayOrders), change: ordersChange, color: Colors.leaf},
            {icon: 'people-outline', label: t('restaurantAnalytics.uniqueCustomers'), value: String(uniqueCustomers), change: customersChange, color: Colors.surface},
            {icon: 'pricetag-outline', label: t('restaurantAnalytics.averageOrder'), value: `${averageOrder.toFixed(2)} €`, change: averageOrderChange, color: Colors.blush},
          ].map(tile => (
            <View key={tile.icon} style={[styles.tile, {backgroundColor: tile.color}]}>
              <View style={styles.tileTop}>
                <IconWrapper name={tile.icon} size={22} color={Colors.darkGreen} />
                <Text style={styles.tileChange}>{tile.change}</Text>
              </View>
              <Text style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>{tile.value}</Text>
              <Text style={styles.tileLabel}>{tile.label}</Text>
            </View>
          ))}
        </View>

        <BarChart
          title={t('restaurantAnalytics.revenueChartTitle')}
          data={revenueChartData}
          valueKey="revenue"
          labelFormat={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k€` : `${v.toFixed(0)} €`)}
          color={Colors.darkGreen}
          dayLabels={dayLabels}
        />

        <BarChart
          title={t('restaurantAnalytics.ordersChartTitle')}
          data={ordersChartData}
          valueKey="orders"
          labelFormat={(v) => `${v}`}
          color={Colors.olive}
          dayLabels={dayLabels}
        />

        <CombinedBarChart
          revenueData={revenueChartData}
          ordersData={ordersChartData}
          title={t('restaurantAnalytics.combinedChartTitle')}
          revenueLegend={t('restaurantAnalytics.revenueLegend')}
          ordersLegend={t('restaurantAnalytics.ordersLegend')}
          dayLabels={dayLabels}
        />

        {topDishes.length > 0 && (
          <>
            <TopDishesChart
              items={topDishes}
              valueKey="orders"
              title={t('restaurantAnalytics.topDishesByOrders')}
              labelFormat={(v) => `${v}`}
              barColor={Colors.olive}
            />
            <TopDishesChart
              items={topDishes}
              valueKey="revenue"
              title={t('restaurantAnalytics.topDishesByRevenue')}
              labelFormat={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k €` : `${v.toFixed(0)} €`)}
              barColor={Colors.darkGreen}
            />
            <RevenueShareChart items={topDishes} title={t('restaurantAnalytics.revenueShareTitle')} />
          </>
        )}
      </ScrollView>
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
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  tile: {
    flexBasis: '45%',
    flexGrow: 1,
    borderRadius: Radius.lg,
    padding: 18,
    gap: 4,
  },
  tileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tileChange: {
    fontSize: 13,
    color: Colors.text,
    fontFamily: fontButton,
  },
  tileValue: {
    fontSize: 32,
    color: Colors.text,
    fontFamily: fontDisplayMedium,
  },
  tileLabel: {
    fontSize: 14,
    color: Colors.gray[700],
    fontFamily: secondaryFont,
  },
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 17,
    color: Colors.darkGreen,
    marginBottom: 16,
    fontFamily: fontButton,
  },
  chartContainer: {
    height: CHART_HEIGHT,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: BAR_MAX_HEIGHT + 44,
  },
  barWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    borderRadius: 6,
    minHeight: 4,
  },
  barValue: {
    fontSize: 11,
    color: Colors.darkGreen,
    marginTop: 4,
    maxWidth: 48,
    textAlign: 'center',
    fontFamily: fontButton,
  },
  barLabel: {
    fontSize: 10,
    color: Colors.textLight,
    marginTop: 2,
    maxWidth: 48,
    textAlign: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 13,
    color: Colors.textLight,
    fontFamily: secondaryFont,
  },
  combinedBarWrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  combinedBarGroup: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  topDishesCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  topDishesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  topDishesLabel: {
    width: 100,
    fontSize: 14,
    color: Colors.text,
    flexShrink: 1,
  },
  topDishesBarBg: {
    flex: 1,
    height: 16,
    backgroundColor: Colors.border,
    borderRadius: 8,
    overflow: 'hidden',
  },
  topDishesBar: {
    height: '100%',
    borderRadius: 8,
    backgroundColor: Colors.olive,
    minWidth: 6,
  },
  topDishesValue: {
    width: 36,
    fontSize: 14,
    color: Colors.darkGreen,
    textAlign: 'right',
    fontFamily: fontButton,
  },
});

export default RestaurantAnalyticsScreen;

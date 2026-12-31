import React, {useState} from 'react';
import {View, Text, Image, TouchableOpacity, StyleSheet, Platform} from 'react-native';
import {Colors, Radius, Shadows} from '../../utils/colors';
import {fontDisplayMedium, fontHeading, fontSub} from '../../utils/fonts';
import api, {getAbsoluteImageUrl, getJpegFallbackUrl} from '../../utils/api';
import IconWrapper from '../IconWrapper';

const namkeFallback = require('../../assets/namke-fallback.png');

const PASTELS = [Colors.sun, Colors.leaf, Colors.blush];

interface RestaurantCardProps {
  id: string;
  name: string;
  cuisine?: string;
  priceRange?: string;
  rating?: number;
  deliveryTime?: string;
  deliveryFee?: string;
  imageUrl?: string | null;
  restaurantImageUrl?: string | null;
  hasCatering?: boolean;
  description?: string;
  isCertified?: boolean;
  onPress?: () => void;
}

function isUsableImageValue(url?: string | null): url is string {
  if (typeof url !== 'string') return false;
  const value = url.trim();
  if (!value) return false;
  if (value === 'null' || value === 'undefined') return false;
  return value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/');
}

const RestaurantCard: React.FC<RestaurantCardProps> = ({
  id,
  name,
  cuisine,
  priceRange,
  rating,
  deliveryTime,
  deliveryFee,
  imageUrl,
  restaurantImageUrl,
  description,
  isCertified,
  onPress,
}) => {
  const [resolvedCandidates, setResolvedCandidates] = useState<string[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const fetchDetail = async () => {
          try {
            const {data} = await api.get(`/restaurants/public/${id}`);
            return data;
          } catch {
            const {data} = await api.get(`/restaurants/${id}/details`);
            return data;
          }
        };
        const data = await fetchDetail();
        const profile = data?.profile ?? {};
        const nextCandidates = [
          data?.restaurant_image_url,
          data?.card_image_url,
          data?.banner_image_url,
          data?.logo_url,
          profile?.restaurant_image_url,
          profile?.card_image_url,
          profile?.banner_image_url,
          profile?.logo_url,
        ].filter(isUsableImageValue);
        if (!cancelled) {
          setResolvedCandidates(nextCandidates);
        }
      } catch {
        // keep existing candidates from props if detail fetch fails
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, imageUrl, restaurantImageUrl]);

  const candidateUrls = React.useMemo(() => {
    const rawCandidates = [
      restaurantImageUrl,
      imageUrl,
      ...resolvedCandidates,
      `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=600&background=002b11&color=fff`,
    ].filter(
      isUsableImageValue,
    );
    const expanded = rawCandidates.flatMap((u) => {
      const absolute = getAbsoluteImageUrl(u) ?? u;
      const jpeg = getJpegFallbackUrl(u);
      return [absolute, jpeg].filter((x): x is string => typeof x === 'string' && x.trim().length > 0);
    });
    // Dédupliquer en conservant l'ordre
    return [...new Set(expanded)];
  }, [restaurantImageUrl, imageUrl, resolvedCandidates]);
  const [imageIndex, setImageIndex] = useState(0);
  const uri = candidateUrls[imageIndex] ?? null;

  React.useEffect(() => {
    setImageIndex(0);
  }, [candidateUrls]);
  return (
    <TouchableOpacity style={[styles.container, {backgroundColor: PASTELS[(Number(id) || 0) % PASTELS.length]}]} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.inner}>
      {uri ? (
        Platform.OS === 'web' ? (
          <View style={styles.image}>
            <img
              src={uri}
              alt={name}
              style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}}
              onError={() => setImageIndex((prev) => prev + 1)}
            />
          </View>
        ) : (
        <Image
          source={{uri}}
          style={styles.image}
          resizeMode="cover"
          onError={() => {
            setImageIndex((prev) => prev + 1);
          }}
        />
        )
      ) : (
        <Image source={namkeFallback} style={styles.image} resizeMode="cover" />
      )}
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>{name}</Text>
        {cuisine || description ? (
          <Text style={styles.description} numberOfLines={3}>{description || cuisine}</Text>
        ) : null}
        <View style={styles.tagsRow}>
          {rating != null && rating > 0 ? (
            <View style={styles.tag}>
              <IconWrapper name="star" size={15} color={Colors.darkGreen} />
              <Text style={styles.rating}>{rating}</Text>
            </View>
          ) : null}
          {isCertified ? <IconWrapper name="shield-checkmark" size={16} color={Colors.darkGreen} /> : null}
        </View>
        {deliveryTime || deliveryFee ? (
          <Text style={styles.meta} numberOfLines={1}>{[deliveryTime, deliveryFee].filter(Boolean).join(' · ')}</Text>
        ) : null}
      </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    marginBottom: 14,
    ...Shadows.md,
  },
  // Coins découpés ici et non sur container : overflow hidden masque l'ombre sur iOS
  inner: {
    flexDirection: 'row-reverse',
    minHeight: 176,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  image: {
    width: '42%',
    alignSelf: 'stretch',
    height: undefined,
  },
  content: {
    flex: 1,
    padding: 18,
    gap: 6,
  },
  name: {
    fontSize: 22,
    lineHeight: 27,
    fontFamily: fontDisplayMedium,
    color: Colors.text,
  },
  rating: {
    fontSize: 14.5,
    fontFamily: fontHeading,
    color: Colors.darkGreen,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 'auto',
  },
  meta: {
    fontSize: 14,
    fontFamily: fontSub,
    color: Colors.gray[700],
  },
  description: {
    fontSize: 14,
    fontFamily: fontSub,
    color: Colors.gray[700],
    lineHeight: 20,
  },
});

export default RestaurantCard;


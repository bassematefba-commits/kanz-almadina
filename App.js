import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput, ScrollView, SafeAreaView, Alert, Modal, KeyboardAvoidingView, Platform, ActivityIndicator, Image, Dimensions } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { productsData as initialProducts, categoriesList } from './data'; 
import * as SecureStore from 'expo-secure-store';

const { width } = Dimensions.get('window'); // للحصول على عرض الشاشة لصور المنتج

// --- 0. شاشة الموافقة ---
function ConsentScreen({ onAccept }) {
  const [agree, setAgree] = useState(false);
  const handleAccept = async () => {
    if (!agree) return Alert.alert('تنبيه', 'يجب الموافقة للمتابعة.');
    await SecureStore.setItemAsync('user_consent', 'true');
    onAccept();
  };
  return (
    <SafeAreaView style={[styles.container, { justifyContent: 'center', padding: 20 }]}>
      <Ionicons name="shield-checkmark" size={80} color="#4A1C2B" style={{ alignSelf: 'center', marginBottom: 20 }} />
      <Text style={{ fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#4A1C2B' }}>مرحباً بك في كنز المدينة</Text>
      <TouchableOpacity style={styles.checkRow} onPress={() => setAgree(!agree)}>
        <Ionicons name={agree ? "checkbox" : "square-outline"} size={24} color="#4A1C2B" />
        <Text style={{ marginLeft: 10, fontSize: 16 }}>أوافق على الشروط وسياسة الخصوصية</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.bigAddButton} onPress={handleAccept}>
        <Text style={styles.bigAddButtonText}>موافق ومتابعة</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// --- 1. الشاشة الرئيسية ---
function HomeScreen({ navigation, addToCart, products }) {
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const filteredProducts = selectedCategory === 'الكل' ? products : products.filter(p => p.category === selectedCategory);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchBar}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#C5A880" />
          <TextInput placeholder="ابحث في كنز المدينة..." placeholderTextColor="#999" style={styles.searchInput} editable={false} />
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
        {categoriesList.map((cat, index) => (
          <TouchableOpacity key={index} style={[styles.categoryBtn, selectedCategory === cat && styles.categoryBtnActive]} onPress={() => setSelectedCategory(cat)}>
            <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.productCard} onPress={() => navigation.navigate('ProductDetails', { product: item, addToCart })}>
            {/* عرض الصورة الأولى للمنتج */}
            <Image source={{ uri: item.images ? item.images[0] : 'https://via.placeholder.com/150' }} style={styles.productImage} resizeMode="cover" />
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.productPrice}>{item.tiers[0].price} ر.س</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

// --- 2. تفاصيل المنتج (معرض الصور) ---
function ProductDetailsScreen({ route, navigation }) {
  const { product, addToCart } = route.params;
  const [activeIndex, setActiveIndex] = useState(0); // لمؤشر الصورة الحالية

  // دالة لتحديث مؤشر النقاط السفلية عند تمرير الصور
  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    setActiveIndex(index);
  };

  // الصور الافتراضية في حال لم يكن هناك صور
  const displayImages = product.images && product.images.length > 0 ? product.images : ['https://via.placeholder.com/400'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* معرض الصور (Carousel) */}
        <View style={{ height: 300, backgroundColor: '#fff' }}>
          <FlatList
            data={displayImages}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={{ width: width, height: 300 }} resizeMode="contain" />
            )}
          />
          {/* النقاط السفلية للصور */}
          <View style={styles.pagination}>
            {displayImages.map((_, index) => (
              <View key={index} style={[styles.dot, activeIndex === index && styles.activeDot]} />
            ))}
          </View>
        </View>

        <View style={styles.detailsContent}>
          <Text style={styles.detailsTitle}>{product.name}</Text>
          <Text style={styles.detailsDesc}>{product.desc}</Text>
          
          <View style={styles.packagingBox}>
            <Text style={styles.packagingTitle}>📦 تفاصيل التعبئة:</Text>
            <Text style={styles.packagingText}>الحبة: {product.packaging.piece.dims} - {product.packaging.piece.weight}</Text>
          </View>
          
          <Text style={styles.detailsPrice}>الإجمالي: {product.tiers[0].price} ر.س</Text>
          
          <TouchableOpacity style={styles.bigAddButton} onPress={() => { addToCart(product); navigation.goBack(); }}>
            <Text style={styles.bigAddButtonText}>أضف إلى السلة</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- 3. السلة والدفع ---
function CartScreen({ cartItems, clearCart }) {
  const [showPayment, setShowPayment] = useState(false);
  const grandTotal = cartItems.reduce((sum, item) => sum + item.tiers[0].price, 0);
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.screenTitle}>السلة</Text>
      {cartItems.length === 0 ? <Text style={{textAlign: 'center', marginTop: 50}}>السلة فارغة</Text> : (
        <>
          <Text style={{ textAlign: 'center', fontSize: 18, fontWeight: 'bold', marginBottom: 20, color: '#4A1C2B' }}>الإجمالي: {grandTotal} ر.س</Text>
          <TouchableOpacity style={styles.checkoutBtn} onPress={() => setShowPayment(true)}>
            <Text style={styles.checkoutBtnText}>إتمام الطلب</Text>
          </TouchableOpacity>
        </>
      )}
      {/* نافذة الدفع مبقاة كما هي للاختصار */}
    </SafeAreaView>
  );
}

// --- 4. الحساب ---
function ProfileScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.profileHeader}>
        <Ionicons name="person-circle" size={80} color="#C5A880" />
        <Text style={styles.profileName}>حسابي</Text>
      </View>
    </SafeAreaView>
  );
}

// --- التنقل ---
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

export default function App() {
  const [cartItems, setCartItems] = useState([]);
  const [hasConsented, setHasConsented] = useState(false);
  const [products] = useState(initialProducts);

  useEffect(() => {
    SecureStore.getItemAsync('user_consent').then(val => { if (val) setHasConsented(true); });
  }, []);

  if (!hasConsented) return <ConsentScreen onAccept={() => setHasConsented(true)} />;

  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={({ route }) => ({ headerShown: false, tabBarActiveTintColor: '#4A1C2B', tabBarInactiveTintColor: '#999', tabBarIcon: ({ color }) => {
        let iconName = route.name === 'الرئيسية' ? 'home' : route.name === 'السلة' ? 'cart' : 'person';
        return <Ionicons name={iconName} size={24} color={color} />;
      }})}>
        <Tab.Screen name="الرئيسية">
          {() => (
            <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#4A1C2B' }, headerTintColor: '#C5A880', headerTitleAlign: 'center' }}>
              <Stack.Screen name="Home" options={{ title: 'كنز المدينة' }}>{(props) => <HomeScreen {...props} addToCart={(p) => setCartItems([...cartItems, p])} products={products} />}</Stack.Screen>
              <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} options={{ title: 'تفاصيل المنتج' }} />
            </Stack.Navigator>
          )}
        </Tab.Screen>
        <Tab.Screen name="السلة">{() => <CartScreen cartItems={cartItems} clearCart={() => setCartItems([])} />}</Tab.Screen>
        <Tab.Screen name="حسابي">
          {() => (
            <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#4A1C2B' }, headerTintColor: '#C5A880', headerTitleAlign: 'center' }}>
              <Stack.Screen name="ProfileHome" component={ProfileScreen} options={{ title: 'حسابي' }} />
            </Stack.Navigator>
          )}
        </Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

// --- التصميم ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F3E8' },
  searchBar: { backgroundColor: '#4A1C2B', padding: 10 },
  searchInputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 8, padding: 10 },
  searchInput: { flex: 1, marginLeft: 10, color: '#333' },
  categoriesScroll: { paddingVertical: 10, paddingHorizontal: 10, maxHeight: 60 },
  categoryBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', marginRight: 10, borderWidth: 1, borderColor: '#E0D5C1' },
  categoryBtnActive: { backgroundColor: '#4A1C2B', borderColor: '#4A1C2B' },
  categoryText: { color: '#4A1C2B' },
  categoryTextActive: { color: '#C5A880', fontWeight: 'bold' },
  row: { justifyContent: 'space-between', paddingHorizontal: 10 },
  productCard: { backgroundColor: '#fff', width: '48%', borderRadius: 10, marginBottom: 15, overflow: 'hidden', borderWidth: 1, borderColor: '#E0D5C1' },
  
  // تنسيق صورة المنتج في القائمة
  productImage: { width: '100%', height: 150, backgroundColor: '#FAFAFA' },
  
  productInfo: { padding: 10 },
  productName: { fontSize: 14, fontWeight: 'bold', height: 40, color: '#333' },
  productPrice: { fontSize: 16, color: '#4A1C2B', fontWeight: 'bold', marginTop: 5 },

  // تنسيقات شاشة التفاصيل
  detailsContent: { padding: 20 },
  detailsTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 10, color: '#4A1C2B' },
  detailsDesc: { fontSize: 16, color: '#555', marginBottom: 15 },
  packagingBox: { backgroundColor: '#F0E6D2', padding: 15, borderRadius: 8, marginBottom: 15 },
  packagingTitle: { fontSize: 16, fontWeight: 'bold', color: '#4A1C2B' },
  packagingText: { fontSize: 14, color: '#333', marginTop: 5 },
  detailsPrice: { fontSize: 22, fontWeight: 'bold', color: '#4A1C2B', marginBottom: 20, textAlign: 'center' },
  bigAddButton: { backgroundColor: '#4A1C2B', padding: 15, borderRadius: 8, alignItems: 'center' },
  bigAddButtonText: { color: '#C5A880', fontWeight: 'bold', fontSize: 16 },

  // نقاط التمرير للصور (Pagination)
  pagination: { flexDirection: 'row', justifyContent: 'center', position: 'absolute', bottom: 10, width: '100%' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ccc', marginHorizontal: 4 },
  activeDot: { backgroundColor: '#4A1C2B', width: 12, height: 8 }, // النقطة النشطة أعرض قليلاً

  screenTitle: { fontSize: 22, fontWeight: 'bold', padding: 20, textAlign: 'center', color: '#4A1C2B' },
  checkoutBtn: { backgroundColor: '#4A1C2B', margin: 20, padding: 15, borderRadius: 8, alignItems: 'center' },
  checkoutBtnText: { color: '#C5A880', fontSize: 18, fontWeight: 'bold' },
  profileHeader: { alignItems: 'center', padding: 30, backgroundColor: '#4A1C2B' },
  profileName: { fontSize: 20, color: '#C5A880', fontWeight: 'bold', marginTop: 10 },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
});

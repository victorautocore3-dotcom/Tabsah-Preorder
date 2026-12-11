/**
 * Store configuration for Pre Order With Tabsah.
 * Keeps delivery fees for Available Goods and store contact details in one place.
 * Flutterwave checkout settings live in src/config/flutterwave.ts.
 */

export interface DeliveryZoneFee {
  id: string;
  label: string;
  description: string;
  feeNaira: number;
  estimatedDays: string;
}

export interface BrandThemeTokens {
  primaryPink: string;
  primaryPinkHover: string;
  secondaryPurple: string;
  secondaryPurpleHover: string;
  softPinkTint: string;
  borderPink: string;
  inkDark: string;
  backgroundWhite: string;
}

export interface StoreConfig {
  storeName: string;
  businessName: string;
  currencySymbol: string;
  currencyCode: string;
  storeWhatsAppNumber: string;
  storeEmail: string;
  storeAddress: string;
  storeInstagramHandle: string;
  storeInstagramUrl: string;
  brandTheme: BrandThemeTokens;
  deliveryFees: DeliveryZoneFee[];
}

export const STORE_CONFIG: StoreConfig = {
  storeName: 'Pre Order With Tabsah',
  businessName: 'Tabsah Preorder & Importation',
  currencySymbol: '₦',
  currencyCode: 'NGN',
  storeWhatsAppNumber: '+2349020059393',
  storeEmail: 'toluwalopeesther80@gmail.com',
  storeAddress: 'House 91, Abuja Estate, Aleke, Ikorodu, Lagos State',
  storeInstagramHandle: '@tabsahs_holdings',
  storeInstagramUrl: 'https://www.instagram.com/tabsahs_holdings',
  brandTheme: {
    primaryPink: '#E8005F',
    primaryPinkHover: '#C4004F',
    secondaryPurple: '#52005C',
    secondaryPurpleHover: '#3D0045',
    softPinkTint: '#FFF1F6',
    borderPink: '#F0D9E3',
    inkDark: '#222222',
    backgroundWhite: '#FFFFFF',
  },
  deliveryFees: [
    {
      id: 'lagos-island',
      label: 'Lagos Island (Lekki, VI, Ikoyi, Ajah)',
      description: 'Fast dispatch across Lagos Island for in-stock goods.',
      feeNaira: 4500,
      estimatedDays: '1 to 2 working days',
    },
    {
      id: 'lagos-mainland',
      label: 'Lagos Mainland (Ikeja, Surulere, Yaba, Gbagada)',
      description: 'Doorstep courier delivery across all Lagos Mainland areas.',
      feeNaira: 3500,
      estimatedDays: '1 to 2 working days',
    },
    {
      id: 'abuja-ph',
      label: 'Abuja & Port Harcourt',
      description: 'Tracked interstate delivery to your doorstep or pickup park.',
      feeNaira: 6500,
      estimatedDays: '2 to 4 working days',
    },
    {
      id: 'nationwide',
      label: 'Other Nigerian States (Ibadan, Enugu, Kano, Benin, Others)',
      description: 'Nationwide delivery to all 36 states.',
      feeNaira: 7500,
      estimatedDays: '3 to 5 working days',
    },
  ],
};

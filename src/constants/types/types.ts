export interface DropdownOption {
  label: string;
  value: string;
  image?: string;
}
export interface ShippingDetailsType {
  id: string;
  userId: string;
  isDeleted: boolean;
  addressType: string;
  serviceName: string;
  serviceId: string;
  serviceData: ServiceData;
}

export interface ServiceData {
  id: string;
  object: string;
  name: string;
  company: string | null;
  street1: string;
  street2: string;
  city: string;
  state: string | null;
  zip: string | null;
  country: string;
  phone: string;
  email: string;
  mode: string;
  residential: boolean | null;
}

export interface ShippingCardProps {
  shippingDetails: ShippingDetailsType;
}

export interface AddressData {
  name: string;
  company: string;
  street1: string;
  street2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
}

export interface UpdateAddressPayload {
  id: string;
  address: AddressData;
}

export interface ShippingFormProps {
  className?: string;
  initialData: ShippingDetailsType;
  formData: ServiceData;
  setFormData: React.Dispatch<React.SetStateAction<ServiceData>>;
}

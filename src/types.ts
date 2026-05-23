export type BrandTheme = {
  companyName: string;
  logoBase64: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
};

export type ActiveUser = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  role: string;
  department: string;
  admissionDate: string;
  photoBase64: string;
};

export type RegistrationCodeResponse = {
  valid: boolean;
  uidCliente: string;
  companyName: string;
};

export type RegistrationPayload = {
  uidCliente: string;
  personal: {
    name: string;
    cpf: string;
    birthDate: string;
    email: string;
    phone: string;
  };
  address: {
    zipCode: string;
    street: string;
    number: string;
    city: string;
    state: string;
  };
  documents: {
    documentType: string;
    documentNumber: string;
    documentImageBase64: string;
  };
};

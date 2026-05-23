import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { initialRegistrationPayload } from "./src/mocks/mockData";
import { api } from "./src/services/api";
import { ActiveUser, BrandTheme, RegistrationPayload } from "./src/types";

type Screen = "login" | "home" | "code" | "register" | "done";

const steps = ["Dados", "Endereco", "Documentos", "Revisao"];

export default function App() {
  const [theme, setTheme] = useState<BrandTheme | null>(null);
  const [screen, setScreen] = useState<Screen>("login");
  const [user, setUser] = useState<ActiveUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [identifier, setIdentifier] = useState("mariana.alves@empresa.com");
  const [password, setPassword] = useState("123456");
  const [code, setCode] = useState("RH2026");
  const [step, setStep] = useState(0);
  const [protocol, setProtocol] = useState("");
  const [payload, setPayload] = useState<RegistrationPayload>(initialRegistrationPayload);

  useEffect(() => {
    api.getWhiteLabelTheme().then(setTheme);
  }, []);

  const colors = useMemo(
    () =>
      theme ?? {
        companyName: "Cadastro RH",
        logoBase64: "",
        primary: "#0f766e",
        secondary: "#134e4a",
        accent: "#f59e0b",
        background: "#f6f8f7",
        text: "#10201e",
      },
    [theme]
  );

  const updatePayload = <K extends keyof RegistrationPayload>(
    group: K,
    value: Partial<RegistrationPayload[K]>
  ) => {
    setPayload((current) => ({
      ...current,
      [group]: { ...(current[group] as object), ...(value as object) },
    }));
  };

  const handleLogin = async () => {
    try {
      setLoading(true);
      const loggedUser = await api.login(identifier, password);
      setUser(loggedUser);
      setScreen("home");
    } catch (error) {
      Alert.alert("Login", error instanceof Error ? error.message : "Falha ao entrar.");
    } finally {
      setLoading(false);
    }
  };

  const handleCode = async () => {
    setLoading(true);
    const result = await api.validateRegistrationCode(code);
    setLoading(false);
    if (!result.valid) {
      Alert.alert("Codigo invalido", "Use RH2026 ou TESTE no prototipo.");
      return;
    }
    setPayload({ ...initialRegistrationPayload, uidCliente: result.uidCliente });
    setStep(0);
    setScreen("register");
  };

  const pickDocumentImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      base64: true,
      quality: 0.72,
    });

    if (!result.canceled && result.assets[0]?.base64) {
      updatePayload("documents", {
        documentImageBase64: `data:image/jpeg;base64,${result.assets[0].base64}`,
      });
    }
  };

  const submitRegistration = async () => {
    try {
      setLoading(true);
      const result = await api.submitRegistration(payload);
      setProtocol(result.protocol);
      setScreen("done");
    } catch (error) {
      Alert.alert("Cadastro", error instanceof Error ? error.message : "Falha ao enviar cadastro.");
    } finally {
      setLoading(false);
    }
  };

  if (!theme) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        {screen !== "login" ? (
          <Header colors={colors} onBack={() => setScreen(user ? "home" : "login")} />
        ) : null}
        {screen === "login" ? (
          <LoginScreen
            colors={colors}
            identifier={identifier}
            password={password}
            loading={loading}
            setIdentifier={setIdentifier}
            setPassword={setPassword}
            onLogin={handleLogin}
            onNewUser={() => setScreen("code")}
          />
        ) : null}
        {screen === "home" && user ? (
          <HomeScreen colors={colors} user={user} onNewRegister={() => setScreen("code")} />
        ) : null}
        {screen === "code" ? (
          <CodeScreen
            colors={colors}
            code={code}
            loading={loading}
            setCode={setCode}
            onValidate={handleCode}
          />
        ) : null}
        {screen === "register" ? (
          <RegisterScreen
            colors={colors}
            payload={payload}
            step={step}
            loading={loading}
            setStep={setStep}
            updatePayload={updatePayload}
            pickDocumentImage={pickDocumentImage}
            submitRegistration={submitRegistration}
          />
        ) : null}
        {screen === "done" ? (
          <DoneScreen colors={colors} protocol={protocol} onReset={() => setScreen("login")} />
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Header({ colors, onBack }: { colors: BrandTheme; onBack: () => void }) {
  return (
    <View style={[styles.header, { backgroundColor: colors.secondary }]}>
      <Pressable onPress={onBack} style={styles.iconButton}>
        <Ionicons name="chevron-back" size={22} color="#fff" />
      </Pressable>
      <Text style={styles.headerTitle}>{colors.companyName}</Text>
      <View style={styles.iconButton} />
    </View>
  );
}

function LoginScreen(props: {
  colors: BrandTheme;
  identifier: string;
  password: string;
  loading: boolean;
  setIdentifier: (value: string) => void;
  setPassword: (value: string) => void;
  onLogin: () => void;
  onNewUser: () => void;
}) {
  return (
    <LinearGradient colors={[props.colors.secondary, props.colors.primary]} style={styles.loginWrap}>
      <View style={styles.loginTop}>
        <Image source={{ uri: props.colors.logoBase64 }} style={styles.logo} />
        <Text style={styles.loginTitle}>{props.colors.companyName}</Text>
        <Text style={styles.loginSubtitle}>Cadastro digital de colaboradores</Text>
      </View>
      <View style={styles.sheet}>
        <Input icon="person-outline" value={props.identifier} onChangeText={props.setIdentifier} placeholder="CPF ou email" />
        <Input icon="lock-closed-outline" value={props.password} onChangeText={props.setPassword} placeholder="Senha" secureTextEntry />
        <Button colors={props.colors} label="Entrar" icon="log-in-outline" loading={props.loading} onPress={props.onLogin} />
        <Pressable style={styles.secondaryAction} onPress={props.onNewUser}>
          <Ionicons name="qr-code-outline" size={18} color={props.colors.primary} />
          <Text style={[styles.secondaryActionText, { color: props.colors.primary }]}>Tenho codigo do RH</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

function HomeScreen({ colors, user, onNewRegister }: { colors: BrandTheme; user: ActiveUser; onNewRegister: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.profileRow}>
        <Image source={{ uri: user.photoBase64 }} style={styles.avatar} />
        <View style={styles.flex}>
          <Text style={[styles.title, { color: colors.text }]}>{user.name}</Text>
          <Text style={styles.muted}>{user.role}</Text>
        </View>
      </View>
      <Info label="Email" value={user.email} />
      <Info label="CPF" value={user.cpf} />
      <Info label="Departamento" value={user.department} />
      <Info label="Admissao" value={user.admissionDate} />
      <Button colors={colors} label="Iniciar novo cadastro" icon="person-add-outline" onPress={onNewRegister} />
    </ScrollView>
  );
}

function CodeScreen(props: {
  colors: BrandTheme;
  code: string;
  loading: boolean;
  setCode: (value: string) => void;
  onValidate: () => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: props.colors.text }]}>Novo cadastro</Text>
      <Text style={styles.muted}>Informe o codigo recebido do RH ou use o leitor de QRCode quando a API estiver pronta.</Text>
      <Input icon="key-outline" value={props.code} onChangeText={props.setCode} placeholder="Codigo do RH" autoCapitalize="characters" />
      <Button colors={props.colors} label="Validar codigo" icon="shield-checkmark-outline" loading={props.loading} onPress={props.onValidate} />
      <View style={styles.qrMock}>
        <Ionicons name="qr-code-outline" size={76} color={props.colors.primary} />
      </View>
    </ScrollView>
  );
}

function RegisterScreen(props: {
  colors: BrandTheme;
  payload: RegistrationPayload;
  step: number;
  loading: boolean;
  setStep: (step: number) => void;
  updatePayload: <K extends keyof RegistrationPayload>(group: K, value: Partial<RegistrationPayload[K]>) => void;
  pickDocumentImage: () => void;
  submitRegistration: () => void;
}) {
  const canGoBack = props.step > 0;
  const canGoNext = props.step < steps.length - 1;

  return (
    <View style={styles.flex}>
      <View style={styles.stepBar}>
        {steps.map((item, index) => (
          <View
            key={item}
            style={[
              styles.stepDot,
              { backgroundColor: index <= props.step ? props.colors.primary : "#d9e2df" },
            ]}
          />
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: props.colors.text }]}>{steps[props.step]}</Text>
        {props.step === 0 ? (
          <>
            <Input icon="person-outline" value={props.payload.personal.name} onChangeText={(name) => props.updatePayload("personal", { name })} placeholder="Nome completo" />
            <Input icon="card-outline" value={props.payload.personal.cpf} onChangeText={(cpf) => props.updatePayload("personal", { cpf })} placeholder="CPF" keyboardType="numeric" />
            <Input icon="calendar-outline" value={props.payload.personal.birthDate} onChangeText={(birthDate) => props.updatePayload("personal", { birthDate })} placeholder="Nascimento" />
            <Input icon="mail-outline" value={props.payload.personal.email} onChangeText={(email) => props.updatePayload("personal", { email })} placeholder="Email" keyboardType="email-address" />
            <Input icon="call-outline" value={props.payload.personal.phone} onChangeText={(phone) => props.updatePayload("personal", { phone })} placeholder="Telefone" keyboardType="phone-pad" />
          </>
        ) : null}
        {props.step === 1 ? (
          <>
            <Input icon="navigate-outline" value={props.payload.address.zipCode} onChangeText={(zipCode) => props.updatePayload("address", { zipCode })} placeholder="CEP" keyboardType="numeric" />
            <Input icon="home-outline" value={props.payload.address.street} onChangeText={(street) => props.updatePayload("address", { street })} placeholder="Endereco" />
            <Input icon="business-outline" value={props.payload.address.number} onChangeText={(number) => props.updatePayload("address", { number })} placeholder="Numero" />
            <Input icon="map-outline" value={props.payload.address.city} onChangeText={(city) => props.updatePayload("address", { city })} placeholder="Cidade" />
            <Input icon="flag-outline" value={props.payload.address.state} onChangeText={(state) => props.updatePayload("address", { state })} placeholder="UF" autoCapitalize="characters" />
          </>
        ) : null}
        {props.step === 2 ? (
          <>
            <Input icon="albums-outline" value={props.payload.documents.documentType} onChangeText={(documentType) => props.updatePayload("documents", { documentType })} placeholder="Tipo de documento" />
            <Input icon="document-text-outline" value={props.payload.documents.documentNumber} onChangeText={(documentNumber) => props.updatePayload("documents", { documentNumber })} placeholder="Numero do documento" />
            <Pressable style={styles.upload} onPress={props.pickDocumentImage}>
              {props.payload.documents.documentImageBase64 ? (
                <Image source={{ uri: props.payload.documents.documentImageBase64 }} style={styles.documentPreview} />
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={36} color={props.colors.primary} />
                  <Text style={[styles.uploadText, { color: props.colors.primary }]}>Selecionar imagem em Base64</Text>
                </>
              )}
            </Pressable>
          </>
        ) : null}
        {props.step === 3 ? <Review payload={props.payload} /> : null}
      </ScrollView>
      <View style={styles.footer}>
        <Pressable
          disabled={!canGoBack}
          style={[styles.footerButton, !canGoBack && styles.disabled]}
          onPress={() => props.setStep(props.step - 1)}
        >
          <Text style={styles.footerText}>Voltar</Text>
        </Pressable>
        <Pressable
          style={[styles.footerButton, { backgroundColor: props.colors.primary }]}
          onPress={canGoNext ? () => props.setStep(props.step + 1) : props.submitRegistration}
        >
          {props.loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.footerTextWhite}>{canGoNext ? "Proximo" : "Enviar"}</Text>}
        </Pressable>
      </View>
    </View>
  );
}

function DoneScreen({ colors, protocol, onReset }: { colors: BrandTheme; protocol: string; onReset: () => void }) {
  return (
    <View style={styles.done}>
      <View style={[styles.doneIcon, { backgroundColor: colors.primary }]}>
        <Ionicons name="checkmark" size={52} color="#fff" />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>Cadastro enviado</Text>
      <Text style={styles.muted}>Protocolo {protocol}</Text>
      <Button colors={colors} label="Voltar ao inicio" icon="home-outline" onPress={onReset} />
    </View>
  );
}

function Review({ payload }: { payload: RegistrationPayload }) {
  return (
    <View>
      <Info label="UID cliente" value={payload.uidCliente} />
      <Info label="Nome" value={payload.personal.name || "Nao informado"} />
      <Info label="CPF" value={payload.personal.cpf || "Nao informado"} />
      <Info label="Email" value={payload.personal.email || "Nao informado"} />
      <Info label="Cidade/UF" value={`${payload.address.city || "-"} / ${payload.address.state || "-"}`} />
      <Info label="Documento" value={`${payload.documents.documentType} ${payload.documents.documentNumber}`} />
      <Info label="Imagem Base64" value={payload.documents.documentImageBase64 ? "Anexada" : "Pendente"} />
    </View>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function Input(props: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
}) {
  return (
    <View style={styles.inputWrap}>
      <Ionicons name={props.icon} size={19} color="#64748b" />
      <TextInput
        style={styles.input}
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor="#8b9a96"
        secureTextEntry={props.secureTextEntry}
        keyboardType={props.keyboardType}
        autoCapitalize={props.autoCapitalize ?? "none"}
      />
    </View>
  );
}

function Button(props: {
  colors: BrandTheme;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.button, { backgroundColor: props.colors.primary }]} onPress={props.onPress}>
      {props.loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          <Ionicons name={props.icon} size={19} color="#fff" />
          <Text style={styles.buttonText}>{props.label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  loginWrap: { flex: 1, justifyContent: "space-between" },
  loginTop: { alignItems: "center", paddingHorizontal: 24, paddingTop: 56 },
  logo: { width: 92, height: 92, borderRadius: 24, marginBottom: 18 },
  loginTitle: { color: "#fff", fontSize: 30, fontWeight: "800" },
  loginSubtitle: { color: "#d8fffa", fontSize: 15, marginTop: 8 },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    gap: 14,
  },
  header: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
  },
  iconButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: "#fff", fontSize: 17, fontWeight: "800" },
  content: { padding: 20, gap: 14 },
  title: { fontSize: 24, fontWeight: "800" },
  muted: { color: "#66736f", fontSize: 15, lineHeight: 22 },
  profileRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 8 },
  avatar: { width: 76, height: 76, borderRadius: 24 },
  inputWrap: {
    minHeight: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#d8e0dd",
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: { flex: 1, color: "#10201e", fontSize: 16 },
  button: {
    minHeight: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  secondaryAction: { minHeight: 42, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  secondaryActionText: { fontWeight: "800" },
  info: { backgroundColor: "#fff", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "#e2e8e5" },
  infoLabel: { color: "#66736f", fontSize: 12, textTransform: "uppercase", fontWeight: "800" },
  infoValue: { color: "#10201e", fontSize: 16, fontWeight: "700", marginTop: 4 },
  qrMock: {
    minHeight: 150,
    borderRadius: 18,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#b7c7c3",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBar: { flexDirection: "row", gap: 8, paddingHorizontal: 20, paddingTop: 18 },
  stepDot: { flex: 1, height: 6, borderRadius: 99 },
  upload: {
    minHeight: 190,
    borderRadius: 18,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#b7c7c3",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  uploadText: { marginTop: 8, fontWeight: "800" },
  documentPreview: { width: "100%", height: 230 },
  footer: { flexDirection: "row", gap: 12, padding: 18, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#e2e8e5" },
  footerButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#6b7280",
  },
  disabled: { opacity: 0.35 },
  footerText: { color: "#fff", fontWeight: "800" },
  footerTextWhite: { color: "#fff", fontWeight: "800", fontSize: 16 },
  done: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 14 },
  doneIcon: { width: 92, height: 92, borderRadius: 46, alignItems: "center", justifyContent: "center" },
});

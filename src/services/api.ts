import { mockActiveUser, mockTheme } from "../mocks/mockData";
import { ActiveUser, BrandTheme, RegistrationCodeResponse, RegistrationPayload } from "../types";

const wait = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));

export const api = {
  async getWhiteLabelTheme(): Promise<BrandTheme> {
    await wait();
    return mockTheme;
  },

  async login(identifier: string, password: string): Promise<ActiveUser> {
    await wait();
    if (!identifier || !password) {
      throw new Error("Informe usuario e senha.");
    }
    return mockActiveUser;
  },

  async validateRegistrationCode(code: string): Promise<RegistrationCodeResponse> {
    await wait();
    const normalized = code.trim().toUpperCase();
    if (normalized === "RH2026" || normalized === "TESTE") {
      return {
        valid: true,
        uidCliente: "cli_9f7a21",
        companyName: mockTheme.companyName,
      };
    }
    return {
      valid: false,
      uidCliente: "",
      companyName: "",
    };
  },

  async submitRegistration(payload: RegistrationPayload): Promise<{ protocol: string }> {
    await wait(700);
    if (!payload.uidCliente) {
      throw new Error("Codigo de cadastro nao validado.");
    }
    return {
      protocol: `CAD-${Date.now().toString().slice(-6)}`,
    };
  },
};

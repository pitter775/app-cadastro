# AGENTS.md

## Objetivo do projeto

Criar um prototipo navegavel de aplicativo mobile para cadastro de colaboradores via RH.
O app deve funcionar inicialmente com dados mocados, mas a estrutura deve facilitar a troca posterior para APIs reais fornecidas pelo cliente.

## Escopo atual

- App mobile em React Native com Expo.
- Fluxo de login para usuario ativo.
- Fluxo de novo cadastro por codigo informado pelo RH.
- Simulacao de validacao de codigo via service mockado.
- Tema white label vindo de mock, simulando retorno de API.
- Cadastro em etapas com preview antes do envio.
- Captura ou selecao de foto/documento em Base64.
- Simulacao de envio de payload para API.
- Tela de usuario ativo mostrando dados mockados.

## Decisoes tecnicas

- O cliente pediu imagens em Base64. Mesmo nao sendo o ideal para performance, o app deve aceitar, exibir e enviar imagens em Base64.
- Toda chamada externa deve passar por services em `src/services`, para facilitar substituicao dos mocks por APIs reais.
- Dados mockados ficam em `src/mocks`.
- Tipos compartilhados ficam em `src/types.ts`.
- A UI deve ser simples, objetiva e otimizada para celular.

## Como rodar

```bash
npm install
npm start
```

Depois, abrir no Expo Go ou em emulador Android/iOS.

## Estrutura

- `App.tsx`: fluxo principal e telas do prototipo.
- `src/mocks/mockData.ts`: dados mockados de tema, usuario e cadastro.
- `src/services/api.ts`: camada de API mockada preparada para trocar por HTTP real.
- `src/types.ts`: contratos usados pelo app.

## Proximos passos naturais

- Substituir `src/services/api.ts` por chamadas reais.
- Adicionar leitura real de QRCode quando o endpoint de validacao estiver definido.
- Adicionar biometria com `expo-local-authentication`.
- Ajustar campos do cadastro conforme contrato final da API.
- Adicionar persistencia local de token/sessao.

## Preferencias do usuario

- Ser direto e objetivo.
- Evitar explicacoes longas durante a execucao.
- Nao fazer push sem pedido explicito.

# Lúmen Humor — Rastreio Clínico Adaptativo de Transtornos do Humor

Aplicação web educativa e de rastreio clínico adaptativo fundamentada no **DSM-5-TR** e na **CID-11**, estruturada sobre um banco de **2.060 perguntas clínicas únicas** em português brasileiro com motor adaptativo computadorizado (CAT), cálculo determinístico de escalas validadas (**PHQ-9**, **GAD-7**, **MDQ** e **C-SSRS**), regras hierárquicas de diagnóstico diferencial e protocolo imediato de segurança.

> **Aviso Clínico e Ético:** Esta plataforma é uma ferramenta de rastreio e autoconhecimento. **Não realiza diagnóstico definitivo** nem substitui avaliação presencial com psiquiatra ou psicólogo habilitado. Em caso de crise emocional no Brasil, ligue gratuitamente para o **CVV — 188 (24h)** ou **SAMU — 192**.

## Recursos Principais

- **2.060 perguntas clínicas únicas** distribuídas em 12 domínios semiológicos (140 itens nucleares/escalas validadas + 1.920 itens semiológicos expandidos).
- **Motor adaptativo (CAT)**: escolhe dinamicamente as perguntas de maior ganho de informação conforme suas respostas, com modos Essencial (~30), Aprofundado (75), Contínuo (até 2.060) e Explorador Pesquisável.
- **Probabilidade de compatibilidade calibrada (até 94%)** com regras hierárquicas DSM-5-TR / CID-11 para 8 quadros/especificadores do humor + 5 diferenciais prioritários (Burnout `QD85`, TAG, Padrão Borderline, TDAH e Luto/Adaptação) + Passo 0 de exclusão orgânica/substâncias.
- **Protocolo imediato de acolhimento e segurança** (PHQ-9 item 9, C-SSRS, delirium, psicose e abstinência) com canais 24h e Plano de Segurança Pessoal (Stanley & Brown).
- **100% privado no navegador** (`localStorage`), sem envio de dados pessoais e com resumo anonimizado pronto para imprimir/PDF na consulta médica.

## Publicar no Firebase Hosting

O repositório já vem configurado com `firebase.json`, `.firebaserc` e deploy automático via GitHub Actions (`.github/workflows/firebase-hosting.yml`).

### Opção 1 — Deploy automático pelo GitHub Actions (recomendado)
1. Acesse o [Console do Firebase](https://console.firebase.google.com/), crie seu projeto e ative o **Hosting**.
2. Em **Configurações do Projeto → Contas de serviço**, clique em **Gerar nova chave privada** (baixe o arquivo JSON).
3. No repositório no GitHub, vá em **Settings → Secrets and variables → Actions**:
   - Em **Secrets**, crie `FIREBASE_SERVICE_ACCOUNT` com o conteúdo completo do JSON baixado.
   - Em **Variables**, crie `FIREBASE_PROJECT_ID` com o ID do seu projeto Firebase.
4. Na aba **Actions** do GitHub, execute **CI & Deploy Firebase Hosting → Run workflow** (ou faça qualquer novo `push` na `main`).

### Opção 2 — Deploy direto pelo terminal (Firebase CLI)
```bash
npm install -g firebase-tools
firebase login
# Edite .firebaserc colocando o ID do seu projeto Firebase
firebase deploy --only hosting
```

## Testes Automatizados

```bash
node tests/verify.mjs
```

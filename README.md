# Caixa Juventude Aprisco — Tutorial de Deploy e Uso

Arquivos incluídos:
- index.html
- styles.css
- app.js
- logo.png

## Objetivo
Site simples para controlar cantinas: criar cantinas, cadastrar produtos, registrar vendas (Pix / Dinheiro), aplicar promoções simples (ex: "2x1") e ver totais por forma de pagamento.

## Antes de publicar (configurar Firebase)
1. Acesse https://console.firebase.google.com/ e crie um projeto novo.
2. No menu do projeto:
   - **Authentication** → Vá em "Método de login" → habilite **Email/Password**.
   - **Firestore Database** → Crie um banco de dados (modo "teste" é mais rápido inicialmente).
3. No painel do projeto, clique em **Configurações do projeto** → **SDKs** e copie o objeto `firebaseConfig`.
4. Abra o arquivo `app.js` e substitua o objeto `firebaseConfig` (as placeholders) pelo seu `firebaseConfig`.

## Criar o usuário ADMIN inicial
No Firebase Console:
1. Vá em **Authentication** → **Usuários** → **Adicionar usuário**.
2. Crie o usuário:
   - Email: **mourao.anavitoria@gmail.com**
   - Senha: **010607**

Esse e-mail será reconhecido pelo site como ADMIN e verá o painel para **criar outros usuários**.

## Regras recomendadas (Firestore)
Enquanto testa, você pode usar regras abertas (somente no início). Depois, ajuste:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /cantinas/{docId} {
      allow read, write: if request.auth != null;
    }
  }
}
```
Isso permite leitura/escrita apenas por usuários autenticados. Para controlar melhor permissões (ex.: só o admin cria usuários), você precisará ajustar regras e/ou usar Cloud Functions — este projeto usa a verificação de e-mail do admin no front-end para mostrar/ocultar a UI de administração.

## Testando localmente
Você pode abrir `index.html` diretamente no navegador, mas para que o Firebase funcione corretamente é melhor hospedá-lo.

## Deploy grátis no Vercel (5 minutos)
1. Crie uma conta em https://vercel.com/ com seu Gmail.
2. No painel Vercel, escolha "New Project" → "Import" → "Link Git Repository".
   - Se você não usa Git, a maneira mais rápida é:
     - Criar um repositório no GitHub e enviar os arquivos.
     - Conectar o repositório no Vercel e fazer o deploy.
3. Alternativa simples: no Vercel, clique em "New Project" → "Deploy manually" e faça o upload do conteúdo da pasta.
4. Depois do deploy, você terá um link como `https://nomedoseusite.vercel.app`.

## Como usar o site (fluxo)
1. Entre com o usuário ADMIN (mourao.anavitoria@gmail.com / 010607).
2. Crie uma cantina (botão "➕ Criar nova cantina").
3. Dentro da cantina: adicione produtos (nome, preço, promo opcional).
   - Promoções simples: escreva no campo "Promo" formatos como `2x1` ou `3x2`.
4. Para registrar uma venda: selecione o produto, forma de pagamento (pix/dinheiro) e quantidade.
5. Totais serão calculados automaticamente:
   - No painel da cantina: Total, Pix, Dinheiro.
   - No painel principal: soma de todas as cantinas.
6. Para criar novos usuários: faça login com o ADMIN e use o painel de "Administração".

## Observações e limitações
- O cálculo de promoção implementado é simples: interpreta strings `NxM` (ex: `2x1`) onde `N` = quantos itens o cliente leva, e `M` = quantos paga. Ex: `2x1` → levar 2 pagando 1.
- Segurança: este projeto usa verificação no front-end para mostrar o painel admin. Para um controle robusto, implemente regras de segurança no Firebase ou use Cloud Functions para validação server-side.
- Se preferir, eu te ajudo passo a passo (prints e cliques) para criar o Firebase e fazer o deploy no Vercel.

## Dúvidas
Se algo não rodar, me diz aqui que eu te explico e corrijo o que for preciso.
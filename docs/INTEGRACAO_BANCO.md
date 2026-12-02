# Integração com banco de dados

## Qual opção escolher?

**Supabase (recomendado para este projeto):**
- Usa PostgreSQL gerenciado.
- Oferece autenticação, API e atualização em tempo real.
- Evita que você precise criar e hospedar toda a infraestrutura do servidor.
- É uma boa opção para sincronizar o painel de chamada e os computadores dos guichês.

**MySQL + MySQL Workbench:**
- MySQL é o banco de dados.
- MySQL Workbench é uma ferramenta gráfica para modelar tabelas, executar SQL e administrar o banco; ele não é, por si só, um servidor/API para o site.
- Para conectar o navegador com segurança, crie uma API backend (por exemplo, Node.js + Express) que conversa com o MySQL.
- Nunca coloque usuário/senha do MySQL dentro do JavaScript do navegador.

## Modelo de dados sugerido

Uma estrutura inicial pode usar duas tabelas:

```sql
CREATE TABLE guiches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero INT NOT NULL UNIQUE,
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE senhas (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(12) NOT NULL UNIQUE,
  tipo ENUM('N', 'P', '+P') NOT NULL,
  nome_paciente VARCHAR(120) NOT NULL,
  motivo VARCHAR(80) NOT NULL,
  status ENUM('aguardando', 'chamada', 'finalizada', 'cancelada')
    NOT NULL DEFAULT 'aguardando',
  guiche_id INT NULL,
  criada_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  chamada_em TIMESTAMP NULL,
  CONSTRAINT fk_senha_guiche
    FOREIGN KEY (guiche_id) REFERENCES guiches(id)
);
```

Para um sistema real, considere armazenar apenas os dados pessoais estritamente necessários. Data de nascimento e informações de atendimento são dados pessoais; defina acesso restrito, política de retenção e medidas de segurança compatíveis com a LGPD.

## Arquitetura recomendada com Supabase

```text
Tela de cadastro ─────┐
                      ├── Supabase (PostgreSQL)
Painel de chamadas ───┤       ├── tabela senhas
                      │       ├── tabela guiches
Computadores dos ─────┘       └── Realtime
guichês
```

Passos gerais:

1. Crie um projeto no Supabase.
2. Crie as tabelas `senhas` e `guiches` no SQL Editor.
3. Cadastre os guichês ativos na tabela `guiches`.
4. Ative políticas de segurança (RLS) e defina quem pode cadastrar, chamar, finalizar ou consultar senhas.
5. No frontend, use a biblioteca oficial `@supabase/supabase-js` para operações autorizadas.
6. Ative Realtime para que a tela pública receba as chamadas sem precisar atualizar a página.
7. Gere a numeração das senhas no backend ou em uma função transacional no banco, evitando códigos duplicados quando dois terminais cadastrarem ao mesmo tempo.

Exemplo ilustrativo de inicialização no frontend (a chave `anon`/publishable pode ser usada no cliente somente com RLS corretamente configurado):

```js
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://SEU-PROJETO.supabase.co',
  'SUA_CHAVE_PUBLICA'
);
```

Exemplo de cadastro básico:

```js
const { data, error } = await supabase
  .from('senhas')
  .insert({
    codigo: 'N001',
    tipo: 'N',
    nome_paciente: 'Paciente',
    motivo: 'Consulta'
  })
  .select()
  .single();

if (error) throw error;
```

Esse exemplo é apenas didático. Em produção, não gere o código no navegador: uma função no banco/backend deve reservar o próximo número e inserir a senha em uma única transação.

## Arquitetura recomendada com MySQL

```text
Frontend (HTML/CSS/JS)
        │ HTTPS
        ▼
API backend (Node.js + Express)
        │ credenciais guardadas no servidor
        ▼
MySQL Server ◄── MySQL Workbench (administração)
```

Passos gerais:

1. Instale o MySQL Server e o MySQL Workbench.
2. Use o Workbench para criar o banco e executar o SQL de criação das tabelas.
3. Crie uma API Node.js com rotas como `POST /api/senhas`, `GET /api/fila`, `POST /api/senhas/:id/chamar` e `POST /api/senhas/:id/finalizar`.
4. Guarde credenciais em variáveis de ambiente no servidor.
5. Faça o frontend chamar a API com `fetch()` usando HTTPS.
6. Implemente autenticação e autorização nas rotas. Para atualização ao vivo, use WebSocket ou Server-Sent Events.

**Importante:** nunca conecte o HTML/JavaScript diretamente ao MySQL, nunca publique credenciais administrativas e não exponha uma chave `service_role` do Supabase no navegador. A regra de prioridade e a atribuição de guichê devem ser executadas de forma atômica no servidor/banco quando vários computadores puderem chamar senhas ao mesmo tempo.

## Qual caminho eu escolheria?

Para este projeto, começaria pelo **Supabase**: ele já reúne banco PostgreSQL, autenticação e recursos de tempo real, reduzindo o trabalho de infraestrutura. Se o objetivo for aprender backend e SQL de forma mais tradicional, MySQL + Node.js + Express é uma excelente trilha de estudo.

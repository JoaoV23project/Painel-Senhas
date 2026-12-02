# Painel de Senhas — Atendimento

Painel web responsivo para cadastro, organização e chamada de senhas em ambientes de atendimento.

## Funcionalidades
- Cadastro de pacientes com motivo e data de nascimento.
- Classificação automática: N (normal), P (preferencial, a partir de 60 anos) e +P (preferência especial ou 80+).
- Regra de chamadas: após 3 senhas N chamadas, prioriza uma +P disponível; após 6 senhas N chamadas, prioriza uma P disponível.
- Distribuição automática e sequencial das chamadas entre os guichês configurados.
- Exibição da última senha chamada e histórico das últimas 10 chamadas.
- Fila de espera com contador e opção de limpeza.
- Interface responsiva para desktop, tablet e celular.

## Configurar a quantidade de guichês
Abra `src/js/script.js` e altere a constante no início do arquivo:

```js
const QUANTIDADE_GUICHE = 4;
```

Por exemplo, para trabalhar com 6 guichês, altere o valor para `6`. As chamadas serão distribuídas em sequência: Guichê 01, Guichê 02, ..., retornando ao Guichê 01 após o último.

## Como executar
Abra `index.html` em um navegador moderno. Não há dependências de build ou servidor.

## Banco de dados
Atualmente, os dados ficam somente na memória da página e são perdidos ao recarregar. Para persistência e uso em vários computadores, será necessário um backend ou serviço de banco de dados, como Supabase (PostgreSQL) ou uma API própria conectada ao MySQL.

Consulte `docs/INTEGRACAO_BANCO.md` para uma explicação da arquitetura recomendada.

## Observação
O painel é uma base funcional de demonstração. Para uso real em clínica, implemente autenticação, controle de acesso, proteção de dados pessoais, auditoria e sincronização entre os terminais.

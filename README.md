# ThamaVet — Agendamento e Prontuário Veterinário

**ThamaVet** é uma aplicação web de **agendamento de consultas e prontuário eletrônico**
para clínicas veterinárias e veterinários autônomos. O sistema organiza o fluxo de
atendimento (tutores, animais, consultas, vacinas e prontuários), substituindo o
controle manual feito em papel e por aplicativos de mensagem.

Os dados do estabelecimento (nome, endereço e telefone) são configuráveis em
**Configurações**, de modo que cada profissional personalize o ThamaVet com a própria
identidade — inclusive nos documentos e receitas gerados.

Desenvolvido como parte do **Projeto Integrador de Tecnologia da Informação II** — UFMS Digital.

## Funcionalidades

- **Agenda do dia** com linha do tempo dos atendimentos e indicadores (consultas do dia, animais e tutores cadastrados, próxima consulta).
- **Cadastro de tutores** (nome, telefone, e-mail).
- **Cadastro de animais** vinculados a um tutor (espécie, raça, idade).
- **Agendamento de consultas** com **validação de conflito de horário** por veterinário.
- **Prontuário eletrônico** por atendimento (diagnóstico, observações) e **histórico do animal**.
- **Interface responsiva** (computador e celular) e dados persistidos no navegador.

## Tecnologias

- **Vue.js 3** — framework de front-end (estado reativo e componentização).
- **HTML5 semântico** — estrutura acessível (`header`, `nav`, `main`, `section`, `form`).
- **CSS3** — design responsivo com variáveis, Flexbox e Grid.
- **localStorage** — persistência dos dados no navegador.

> Nas próximas etapas do Projeto Integrador (PI-III), o armazenamento em `localStorage`
> será substituído por um back-end em **PHP** com banco de dados **MySQL**.

## Como executar

A aplicação é estática e roda direto no navegador. Para garantir o funcionamento do
`localStorage`, recomenda-se servir os arquivos por um servidor local:

```bash
# na pasta do projeto
python -m http.server 8000
# acesse http://localhost:8000
```

Ou abra a pasta no VS Code e use a extensão **Live Server**.
Também é possível abrir o arquivo `index.html` diretamente no navegador.

## Estrutura

```
clinica-vet/
├── index.html          # estrutura e marcação semântica
├── css/
│   └── styles.css      # design system e estilos responsivos
└── js/
    ├── vue.global.prod.js   # Vue 3 (vendorizado, execução offline)
    └── app.js               # lógica da aplicação (estado, regras, persistência)
```

## Entidades

`Tutor` · `Animal` · `Consulta` · `Veterinário` — um tutor possui vários animais (1:N),
e cada consulta relaciona um animal a um veterinário em uma data e horário.

---

Autor: **Julio Cesar Duarte Leon** — Tecnologia da Informação, UFMS Digital.

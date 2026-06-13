/* ===========================================================
   ThamaVet — lógica da aplicação (Vue 3)
   Camada 1: núcleo clínico (prontuário, vacinas, peso, receita)
   + buscas, WhatsApp e ficha do animal.
   =========================================================== */
const { createApp } = Vue;
const STORAGE_KEY = 'thamavet_dados_v1';

/* ---------- utilidades de data ---------- */
function hojeISO () {
  const d = new Date(), off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}
function maisDias (n) {
  const d = new Date(); d.setDate(d.getDate() + n);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}
function maisMeses (n) {
  const d = new Date(); d.setMonth(d.getMonth() + n);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

/* ---------- dados de demonstração ---------- */
function dadosIniciais () {
  return {
    clinica: {
      nome: 'Clínica Pet Vida',
      endereco: 'Av. Afonso Pena, 1000 — Campo Grande/MS',
      telefone: '(67) 3333-0000'
    },
    tutores: [
      { id: 1, nome: 'Mariana Lopes',  telefone: '67999123344', email: 'mariana.lopes@email.com' },
      { id: 2, nome: 'Rafael Antunes', telefone: '67998762211', email: '' },
      { id: 3, nome: 'Carla Menezes',  telefone: '67999887766', email: 'carla.m@email.com' }
    ],
    veterinarios: [
      { id: 1, nome: 'Dra. Patrícia Sá',  crmv: 'CRMV-MS 1234', especialidade: 'Clínica geral' },
      { id: 2, nome: 'Dr. André Coutinho', crmv: 'CRMV-MS 2087', especialidade: 'Ortopedia' },
      { id: 3, nome: 'Dra. Helena Vidal',  crmv: 'CRMV-MS 3391', especialidade: 'Endocrinologia' }
    ],
    animais: [
      { id: 1, nome: 'Thor', especie: 'Cão', raca: 'Labrador', sexo: 'Macho', nascimento: maisMeses(-48), tutorId: 1, foto: null, peso: 30.2 },
      { id: 2, nome: 'Mel',  especie: 'Gato', raca: 'SRD', sexo: 'Fêmea', nascimento: hojeISO().slice(0,7)+'-10', tutorId: 1, foto: null, peso: 4.1 },
      { id: 3, nome: 'Bidu', especie: 'Cão', raca: 'Poodle', sexo: 'Macho', nascimento: maisMeses(-84), tutorId: 2, foto: null, peso: 9.4 },
      { id: 4, nome: 'Kiwi', especie: 'Ave', raca: 'Calopsita', sexo: 'Fêmea', nascimento: maisMeses(-12), tutorId: 3, foto: null, peso: 0.09 }
    ],
    vacinas: [
      { id: 1, animalId: 1, nome: 'V10 (Déctupla)', data: maisMeses(-11), lote: 'LB2231', proximaDose: maisDias(20) },
      { id: 2, animalId: 1, nome: 'Antirrábica',    data: maisMeses(-11), lote: 'AR0098', proximaDose: maisDias(20) },
      { id: 3, animalId: 3, nome: 'V10 (Déctupla)', data: maisMeses(-13), lote: 'LB2190', proximaDose: maisDias(-30) },
      { id: 4, animalId: 2, nome: 'Quádrupla felina', data: maisMeses(-2), lote: 'QF1145', proximaDose: maisDias(120) }
    ],
    consultas: [
      { id: 1, animalId: 1, vetId: 1, data: maisMeses(-6), hora: '09:00', motivo: 'Check-up', status: 'Realizada',
        prontuario: pront({ peso: 28.0, diagnostico: 'Sobrepeso leve', conduta: 'Ajuste de dieta e retorno em 3 meses.' }) },
      { id: 2, animalId: 1, vetId: 1, data: maisMeses(-3), hora: '09:30', motivo: 'Retorno — controle de peso', status: 'Realizada',
        prontuario: pront({ peso: 29.5, diagnostico: 'Evolução positiva', conduta: 'Manter dieta.' }) },
      { id: 3, animalId: 1, vetId: 1, data: hojeISO(), hora: '08:30', motivo: 'Vacinação anual', status: 'Realizada',
        prontuario: pront({ peso: 30.2, diagnostico: 'Animal saudável', conduta: 'Vacina V10 aplicada. Retorno em 12 meses.',
          prescricao: [{ medicamento: 'Vermífugo (Drontal Plus)', dose: '1 comprimido', via: 'Oral', frequencia: 'Dose única', duracao: '—' }] }) },
      { id: 4, animalId: 3, vetId: 2, data: hojeISO(), hora: '10:00', motivo: 'Claudicação pata traseira', status: 'Agendada',
        prontuario: pront({}) },
      { id: 5, animalId: 2, vetId: 3, data: hojeISO(), hora: '14:30', motivo: 'Retorno — controle de peso', status: 'Agendada',
        prontuario: pront({}) },
      { id: 6, animalId: 4, vetId: 1, data: maisDias(2), hora: '09:00', motivo: 'Avaliação de plumagem', status: 'Agendada',
        prontuario: pront({}) }
    ],
    servicos: [
      { id: 1, nome: 'Consulta clínica',     tipo: 'Serviço', preco: 80, estoque: null },
      { id: 2, nome: 'Banho & tosa',         tipo: 'Serviço', preco: 60, estoque: null },
      { id: 3, nome: 'Exame de sangue',      tipo: 'Serviço', preco: 90, estoque: null },
      { id: 4, nome: 'Vacina V10',           tipo: 'Produto', preco: 95, estoque: 12 },
      { id: 5, nome: 'Vermífugo (comp.)',    tipo: 'Produto', preco: 35, estoque: 20 },
      { id: 6, nome: 'Antipulgas (pipeta)',  tipo: 'Produto', preco: 65, estoque: 3 }
    ],
    lancamentos: [
      { id: 1, tipo: 'entrada', descricao: 'Atendimento — Thor (vacinação)', valor: 175, data: hojeISO(),    categoria: 'Atendimento' },
      { id: 2, tipo: 'entrada', descricao: 'Consulta — Bidu',                 valor: 80,  data: maisDias(-2), categoria: 'Atendimento' },
      { id: 3, tipo: 'saida',   descricao: 'Compra de insumos (vacinas)',     valor: 420, data: maisDias(-5), categoria: 'Estoque' },
      { id: 4, tipo: 'saida',   descricao: 'Conta de energia',                valor: 280, data: maisDias(-7), categoria: 'Despesa fixa' }
    ]
  };
}
function pront (o) {
  return {
    queixa: o.queixa || '',
    anamnese: o.anamnese || '',
    exame: { peso: o.peso ?? '', temp: o.temp || '', fc: o.fc || '', fr: o.fr || '', mucosas: o.mucosas || '', hidratacao: o.hidratacao || '' },
    diagnostico: o.diagnostico || '',
    conduta: o.conduta || '',
    prescricao: o.prescricao || []
  };
}

createApp({
  data () {
    return {
      ready: false,
      auth: { cloud: !!(window.db && window.db.cloud), needed: false, email: '', senha: '', erro: '', carregando: false, modo: 'login', userEmail: '' },
      view: 'inicio',
      busca: '',
      tabs: [
        { id: 'inicio',    label: 'Início',    icon: '🏠' },
        { id: 'agenda',    label: 'Agenda',    icon: '📅' },
        { id: 'animais',   label: 'Animais',   icon: '🐾' },
        { id: 'tutores',   label: 'Tutores',   icon: '👤' },
        { id: 'consultas', label: 'Consultas', icon: '🩺' },
        { id: 'catalogo',  label: 'Catálogo',  icon: '🏷️' },
        { id: 'financeiro',label: 'Financeiro',icon: '💰' },
        { id: 'config',    label: 'Config',    icon: '⚙️' }
      ],
      clinica: { nome: '', endereco: '', telefone: '' },
      tutores: [], veterinarios: [], animais: [], vacinas: [], consultas: [], servicos: [], lancamentos: [],
      formTutor: { nome: '', telefone: '', email: '' },
      formAnimal: { nome: '', especie: 'Cão', raca: '', sexo: 'Macho', nascimento: '', tutorId: '', foto: null, peso: '' },
      formConsulta: { animalId: '', vetId: 1, data: hojeISO(), hora: '', motivo: '' },
      formVacina: { nome: '', data: hojeISO(), lote: '', proximaDose: '' },
      novoMed: { medicamento: '', dose: '', via: 'Oral', frequencia: '', duracao: '' },
      formServico: { nome: '', tipo: 'Serviço', preco: '', estoque: '' },
      formDespesa: { descricao: '', valor: '', data: hojeISO(), categoria: '' },
      itemSel: { servicoId: '', qtd: 1 },
      erroConsulta: '',
      atendimento: { aberto: false, consulta: null },
      ficha: { aberta: false, animal: null }
    };
  },

  created () { this.boot(); },

  computed: {
    hojeISOattr () { return hojeISO(); },
    hojeExtenso () {
      return new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    },
    consultasHoje () {
      const h = hojeISO();
      return this.consultas.filter(c => c.data === h).sort((a, b) => a.hora.localeCompare(b.hora));
    },
    proximaConsulta () { return this.consultasHoje.find(c => c.status !== 'Realizada') || null; },
    consultasOrdenadas () {
      return [...this.consultas].sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
    },
    atendimentosMes () {
      const ym = hojeISO().slice(0, 7);
      return this.consultas.filter(c => c.data.slice(0, 7) === ym && c.status === 'Realizada').length;
    },
    vacinasAVencer () {
      const lim = maisDias(30);
      return this.vacinas.filter(v => v.proximaDose && v.proximaDose <= lim)
        .sort((a, b) => a.proximaDose.localeCompare(b.proximaDose));
    },
    aniversariantes () {
      const mes = hojeISO().slice(5, 7);
      return this.animais.filter(a => a.nascimento && a.nascimento.slice(5, 7) === mes);
    },
    resultadosBusca () {
      const q = this.busca.trim().toLowerCase();
      if (!q) return null;
      const animais = this.animais.filter(a =>
        a.nome.toLowerCase().includes(q) || a.especie.toLowerCase().includes(q) || (a.raca || '').toLowerCase().includes(q));
      const tutores = this.tutores.filter(t => t.nome.toLowerCase().includes(q));
      return { animais, tutores };
    },
    receitaMes () {
      const ym = hojeISO().slice(0, 7);
      return this.lancamentos.filter(l => l.tipo === 'entrada' && l.data.slice(0, 7) === ym).reduce((s, l) => s + Number(l.valor), 0);
    },
    despesaMes () {
      const ym = hojeISO().slice(0, 7);
      return this.lancamentos.filter(l => l.tipo === 'saida' && l.data.slice(0, 7) === ym).reduce((s, l) => s + Number(l.valor), 0);
    },
    saldoMes () { return this.receitaMes - this.despesaMes; },
    estoqueBaixo () { return this.servicos.filter(s => s.tipo === 'Produto' && Number(s.estoque) <= 5); },
    lancamentosOrdenados () { return [...this.lancamentos].sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id); }
  },

  methods: {
    blob () {
      return {
        clinica: this.clinica, tutores: this.tutores, veterinarios: this.veterinarios,
        animais: this.animais, vacinas: this.vacinas, consultas: this.consultas,
        servicos: this.servicos, lancamentos: this.lancamentos
      };
    },
    persistir () {
      if (window.db) window.db.save(this.blob()).catch(e => console.error('Erro ao salvar:', e));
    },
    async boot () {
      try {
        if (this.auth.cloud) {
          const sess = await window.db.session();
          if (!sess) { this.auth.needed = true; this.ready = true; return; }
          const u = await window.db.user();
          this.auth.userEmail = u ? u.email : '';
        }
        const dados = window.db ? await window.db.load() : null;
        this.applyData(dados);
      } catch (e) {
        console.error(e);
        this.applyData(null);
      }
      this.ready = true;
    },
    applyData (d) {
      d = d || dadosIniciais();
      (d.consultas || []).forEach(c => { if (!c.itens) c.itens = []; if (c.lancamentoId === undefined) c.lancamentoId = null; });
      this.clinica = d.clinica || { nome: '', endereco: '', telefone: '' };
      this.tutores = d.tutores || [];
      this.veterinarios = d.veterinarios || [];
      this.animais = d.animais || [];
      this.vacinas = d.vacinas || [];
      this.consultas = d.consultas || [];
      this.servicos = d.servicos || [];
      this.lancamentos = d.lancamentos || [];
    },
    async entrar () {
      this.auth.erro = '';
      if (!this.auth.email || !this.auth.senha) { this.auth.erro = 'Informe e-mail e senha.'; return; }
      this.auth.carregando = true;
      try {
        if (this.auth.modo === 'cadastro') await window.db.signUp(this.auth.email, this.auth.senha);
        await window.db.signIn(this.auth.email, this.auth.senha);
        const u = await window.db.user();
        this.auth.userEmail = u ? u.email : '';
        const dados = await window.db.load();
        this.applyData(dados);
        if (!dados) await window.db.save(this.blob());
        this.auth.needed = false;
        this.auth.senha = '';
      } catch (e) {
        this.auth.erro = (e && e.message) ? e.message : 'Não foi possível entrar.';
      }
      this.auth.carregando = false;
    },
    async sair () {
      try { await window.db.signOut(); } catch (e) {}
      location.reload();
    },
    novoId (l) { return l.length ? Math.max(...l.map(i => i.id)) + 1 : 1; },

    especieIcon (e) { return { 'Cão': '🐶', 'Gato': '🐱', 'Ave': '🐦', 'Roedor': '🐹' }[e] || '🐾'; },
    iniciais (n) { return n.split(' ').filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join(''); },
    animalDe (c) { return this.animais.find(a => a.id === c.animalId) || { nome: '—', especie: 'Outro' }; },
    vetDe (c) { return this.veterinarios.find(v => v.id === c.vetId) || { nome: '—', crmv: '' }; },
    tutorDoAnimal (a) { return this.tutores.find(t => t.id === a.tutorId) || { nome: '—', telefone: '' }; },
    animaisDoTutor (id) { return this.animais.filter(a => a.tutorId === id); },
    statusClasse (s) { return s === 'Realizada' ? 'badge--realizada' : 'badge--agendada'; },
    diaCurto (iso) { if (!iso) return '—'; const [a, m, d] = iso.split('-'); return `${d}/${m}`; },
    dataBR (iso) { if (!iso) return '—'; const [a, m, d] = iso.split('-'); return `${d}/${m}/${a}`; },
    idade (a) {
      if (!a.nascimento) return a.idade || 'idade n/i';
      const n = new Date(a.nascimento), h = new Date();
      let anos = h.getFullYear() - n.getFullYear();
      if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) anos--;
      if (anos < 1) {
        const meses = Math.max(1, Math.round((h - n) / (1000 * 60 * 60 * 24 * 30)));
        return meses + (meses === 1 ? ' mês' : ' meses');
      }
      return anos + (anos === 1 ? ' ano' : ' anos');
    },

    /* ---- cadastros ---- */
    addTutor () {
      this.tutores.push({ id: this.novoId(this.tutores), ...this.formTutor });
      this.formTutor = { nome: '', telefone: '', email: '' };
      this.persistir();
    },
    addAnimal () {
      this.animais.push({ id: this.novoId(this.animais), ...this.formAnimal, tutorId: Number(this.formAnimal.tutorId), peso: Number(this.formAnimal.peso) || '' });
      this.formAnimal = { nome: '', especie: 'Cão', raca: '', sexo: 'Macho', nascimento: '', tutorId: '', foto: null, peso: '' };
      this.persistir();
    },
    onFoto (e, alvo) {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { alvo.foto = r.result; this.persistir(); };
      r.readAsDataURL(f);
    },
    addConsulta () {
      this.erroConsulta = '';
      const f = this.formConsulta;
      const conflito = this.consultas.some(c => c.vetId === Number(f.vetId) && c.data === f.data && c.hora === f.hora);
      if (conflito) {
        const v = this.veterinarios.find(x => x.id === Number(f.vetId));
        this.erroConsulta = `${v.nome} já tem uma consulta em ${this.diaCurto(f.data)} às ${f.hora}. Escolha outro horário.`;
        return;
      }
      this.consultas.push({
        id: this.novoId(this.consultas), animalId: Number(f.animalId), vetId: Number(f.vetId),
        data: f.data, hora: f.hora, motivo: f.motivo, status: 'Agendada', prontuario: pront({}), itens: [], lancamentoId: null
      });
      this.formConsulta = { animalId: '', vetId: 1, data: hojeISO(), hora: '', motivo: '' };
      this.persistir();
      this.view = 'agenda';
    },
    concluir (c) { c.status = 'Realizada'; this.persistir(); },

    /* ---- catálogo, itens e financeiro (Camada 2) ---- */
    fmtMoeda (v) { return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); },
    addServico () {
      const f = this.formServico;
      this.servicos.push({ id: this.novoId(this.servicos), nome: f.nome, tipo: f.tipo, preco: Number(f.preco) || 0, estoque: f.tipo === 'Produto' ? (Number(f.estoque) || 0) : null });
      this.formServico = { nome: '', tipo: 'Serviço', preco: '', estoque: '' };
      this.persistir();
    },
    addItem (c) {
      const s = this.servicos.find(x => x.id === Number(this.itemSel.servicoId));
      if (!s) return;
      const qtd = Math.max(1, Number(this.itemSel.qtd) || 1);
      c.itens.push({ servicoId: s.id, nome: s.nome, preco: s.preco, qtd, tipo: s.tipo });
      if (s.tipo === 'Produto' && s.estoque != null) s.estoque = Math.max(0, s.estoque - qtd);
      this.itemSel = { servicoId: '', qtd: 1 };
      this.persistir();
    },
    removerItem (c, i) {
      const it = c.itens[i];
      const s = this.servicos.find(x => x.id === it.servicoId);
      if (s && s.tipo === 'Produto' && s.estoque != null) s.estoque += it.qtd;
      c.itens.splice(i, 1);
      this.persistir();
    },
    consultaTotal (c) { return (c.itens || []).reduce((t, i) => t + i.preco * i.qtd, 0); },
    addDespesa () {
      const f = this.formDespesa;
      if (!f.descricao || !f.valor) return;
      this.lancamentos.push({ id: this.novoId(this.lancamentos), tipo: 'saida', descricao: f.descricao, valor: Number(f.valor), data: f.data, categoria: f.categoria || 'Despesa' });
      this.formDespesa = { descricao: '', valor: '', data: hojeISO(), categoria: '' };
      this.persistir();
    },

    /* ---- atendimento / prontuário ---- */
    abrirAtendimento (c) { this.atendimento = { aberto: true, consulta: c }; },
    fecharAtendimento () { this.atendimento = { aberto: false, consulta: null }; },
    addMed (c) {
      if (!this.novoMed.medicamento) return;
      c.prontuario.prescricao.push({ ...this.novoMed });
      this.novoMed = { medicamento: '', dose: '', via: 'Oral', frequencia: '', duracao: '' };
      this.persistir();
    },
    removerMed (c, i) { c.prontuario.prescricao.splice(i, 1); this.persistir(); },
    salvarAtendimento () {
      const c = this.atendimento.consulta;
      if (c.prontuario.exame.peso) {
        const a = this.animalDe(c);
        if (a && a.id) a.peso = Number(c.prontuario.exame.peso);
      }
      if (c.prontuario.diagnostico) c.status = 'Realizada';
      const total = this.consultaTotal(c);
      if (total > 0) {
        const desc = 'Atendimento — ' + this.animalDe(c).nome;
        if (c.lancamentoId) {
          const l = this.lancamentos.find(x => x.id === c.lancamentoId);
          if (l) { l.valor = total; l.descricao = desc; l.data = c.data; }
        } else {
          const id = this.novoId(this.lancamentos);
          this.lancamentos.push({ id, tipo: 'entrada', descricao: desc, valor: total, data: c.data, categoria: 'Atendimento' });
          c.lancamentoId = id;
        }
      }
      this.persistir();
      this.fecharAtendimento();
    },

    /* ---- ficha do animal ---- */
    abrirFicha (a) { this.ficha = { aberta: true, animal: a }; },
    fecharFicha () { this.ficha = { aberta: false, animal: null }; },
    vacinasDoAnimal (id) { return this.vacinas.filter(v => v.animalId === id).sort((a, b) => b.data.localeCompare(a.data)); },
    historicoConsultas (id) {
      return this.consultas.filter(c => c.animalId === id).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
    },
    addVacina (animal) {
      if (!this.formVacina.nome) return;
      this.vacinas.push({ id: this.novoId(this.vacinas), animalId: animal.id, ...this.formVacina });
      this.formVacina = { nome: '', data: hojeISO(), lote: '', proximaDose: '' };
      this.persistir();
    },
    pesosDoAnimal (id) {
      return this.consultas
        .filter(c => c.animalId === id && c.prontuario.exame.peso)
        .map(c => ({ data: c.data, peso: Number(c.prontuario.exame.peso) }))
        .sort((a, b) => a.data.localeCompare(b.data));
    },
    pesoPath (id) {
      const pts = this.pesosDoAnimal(id);
      if (pts.length < 2) return '';
      const W = 280, H = 90, pad = 8;
      const xs = pts.map((_, i) => pad + i * (W - 2 * pad) / (pts.length - 1));
      const min = Math.min(...pts.map(p => p.peso)), max = Math.max(...pts.map(p => p.peso));
      const rng = (max - min) || 1;
      const ys = pts.map(p => H - pad - (p.peso - min) / rng * (H - 2 * pad));
      return xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
    },

    /* ---- WhatsApp ---- */
    whatsapp (tutor, msg) {
      const tel = ('55' + (tutor.telefone || '').replace(/\D/g, ''));
      window.open(`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`, '_blank');
    },
    lembreteVacina (v) {
      const a = this.animais.find(x => x.id === v.animalId);
      const t = this.tutorDoAnimal(a);
      const msg = `Olá, ${t.nome}! Lembrete da ${this.clinica.nome}: a vacina ${v.nome} do(a) ${a.nome} está prevista para ${this.dataBR(v.proximaDose)}. Deseja agendar?`;
      this.whatsapp(t, msg);
    },
    lembreteAniversario (a) {
      const t = this.tutorDoAnimal(a);
      const msg = `Olá, ${t.nome}! A ${this.clinica.nome} deseja um feliz aniversário ao(à) ${a.nome}! 🐾🎉`;
      this.whatsapp(t, msg);
    },

    /* ---- impressão de documentos ---- */
    imprimirReceita (c) {
      const a = this.animalDe(c), t = this.tutorDoAnimal(a), v = this.vetDe(c);
      const linhas = c.prontuario.prescricao.map((p, i) =>
        `<tr><td>${i + 1}</td><td><strong>${p.medicamento}</strong></td><td>${p.dose}</td><td>${p.via}</td><td>${p.frequencia}</td><td>${p.duracao}</td></tr>`).join('');
      const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Receituário</title>
        <style>body{font-family:Arial,sans-serif;color:#15302a;padding:40px;max-width:720px;margin:auto}
        h1{font-size:18px;color:#0f766e;margin:0}.sub{color:#62736d;font-size:13px;margin:2px 0 18px}
        .box{border:1px solid #e3eae8;border-radius:10px;padding:14px 16px;margin-bottom:16px;font-size:14px}
        table{width:100%;border-collapse:collapse;font-size:13px}th,td{border-bottom:1px solid #e3eae8;padding:7px;text-align:left}
        .ass{margin-top:60px;text-align:center;font-size:13px}.ass hr{width:260px;border:none;border-top:1px solid #15302a;margin:0 auto 4px}</style></head>
        <body><h1>${this.clinica.nome}</h1><p class="sub">${this.clinica.endereco} · ${this.clinica.telefone}</p>
        <h2 style="font-size:15px">Receituário Veterinário</h2>
        <div class="box"><strong>Paciente:</strong> ${a.nome} (${a.especie}, ${a.raca || 's/ raça'}) &nbsp;·&nbsp;
        <strong>Tutor(a):</strong> ${t.nome}<br><strong>Data:</strong> ${this.dataBR(c.data)}</div>
        <table><thead><tr><th>#</th><th>Medicamento</th><th>Dose</th><th>Via</th><th>Frequência</th><th>Duração</th></tr></thead>
        <tbody>${linhas || '<tr><td colspan="6">Sem prescrições.</td></tr>'}</tbody></table>
        <div class="ass"><hr>${v.nome} — ${v.crmv}</div>
        <script>window.onload=function(){window.print()}<\/script></body></html>`;
      const w = window.open('', '_blank'); w.document.write(html); w.document.close();
    }
  }
}).mount('#app');

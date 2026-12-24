// =============================================
// SCRIPT PRINCIPAL - Delícias da Tia Rose (V2)
// =============================================

document.addEventListener('DOMContentLoaded', () => {

    // =============================================
    // 1. CARRINHO DE COMPRAS
    // =============================================
    let carrinho = [];
    let modoEntrega = 'retirar';
    const TAXA_ENTREGA = 5.00;

    function atualizarContador() {
        const total = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
        const contador = document.getElementById('carrinho-contador');
        const btn = document.getElementById('btn-carrinho-flutuante');
        if (contador) contador.textContent = total;
        if (btn) btn.style.display = total > 0 ? 'flex' : 'none';
    }

    function calcularSubtotal() {
        return carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
    }

    function calcularTotal() {
        const subtotal = calcularSubtotal();
        return modoEntrega === 'entregar' ? subtotal + TAXA_ENTREGA : subtotal;
    }

    function formatarMoeda(valor) {
        const num = Number(valor) || 0;
        return 'R$ ' + num.toFixed(2).replace('.', ',');
    }

    function limparTelefone(fone) {
        const digits = String(fone || '').replace(/\D/g, '');
        if (!digits) return '';
        if (digits.startsWith('55') && digits.length >= 12) return digits;
        if (digits.length === 10 || digits.length === 11) return '55' + digits;
        return digits;
    }

    function renderizarCarrinho() {
        const lista = document.getElementById('carrinho-lista');
        const vazio = document.getElementById('carrinho-vazio');
        const footer = document.getElementById('modal-carrinho-footer');

        if (!lista) return;
        lista.innerHTML = '';

        if (carrinho.length === 0) {
            if (vazio) vazio.style.display = 'block';
            if (footer) footer.style.display = 'none';
            return;
        }

        if (vazio) vazio.style.display = 'none';
        if (footer) footer.style.display = 'block';

        carrinho.forEach((item, index) => {
            const subtotalItem = item.preco * item.quantidade;
            const div = document.createElement('div');
            div.className = 'carrinho-item';
            div.innerHTML = `
                <div class="carrinho-item-info">
                    <span class="carrinho-item-nome">${escapeHtml(item.nome)}</span>
                    <span class="carrinho-item-unitario">
                        ${formatarMoeda(item.preco)} × ${item.quantidade} = 
                        <strong>${formatarMoeda(subtotalItem)}</strong>
                    </span>
                </div>
                <div class="carrinho-item-controles">
                    <button class="btn-qtd" data-index="${index}" data-delta="-1">−</button>
                    <span class="carrinho-item-qtd">${item.quantidade}</span>
                    <button class="btn-qtd" data-index="${index}" data-delta="1">+</button>
                    <button class="btn-remover-item" data-index="${index}" title="Remover">🗑️</button>
                </div>
            `;
            lista.appendChild(div);
        });

        lista.querySelectorAll('.btn-qtd').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index, 10);
                const delta = parseInt(btn.dataset.delta, 10);
                alterarQuantidade(index, delta);
            });
        });
        lista.querySelectorAll('.btn-remover-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index, 10);
                removerItem(index);
            });
        });

        const totalDiv = document.createElement('div');
        totalDiv.className = 'carrinho-resumo';
        const subtotal = calcularSubtotal();
        const taxaLinha = modoEntrega === 'entregar'
            ? `<div class="carrinho-taxa-entrega"><span>Taxa de entrega:</span><span>+ ${formatarMoeda(TAXA_ENTREGA)}</span></div>`
            : '';
        totalDiv.innerHTML = `
            <span>${carrinho.length} ${carrinho.length === 1 ? 'item' : 'itens'} no carrinho</span>
            <span class="carrinho-total-destaque">${formatarMoeda(subtotal)}</span>
        `;
        lista.appendChild(totalDiv);

        if (taxaLinha) {
            const taxaDiv = document.createElement('div');
            taxaDiv.innerHTML = taxaLinha;
            lista.appendChild(taxaDiv);
        }

        const totalValor = document.getElementById('carrinho-total-valor');
        if (totalValor) totalValor.textContent = formatarMoeda(calcularTotal());
    }

    function alterarQuantidade(index, delta) {
        if (!carrinho[index]) return;
        carrinho[index].quantidade += delta;
        if (carrinho[index].quantidade <= 0) {
            carrinho.splice(index, 1);
        }
        atualizarContador();
        renderizarCarrinho();
    }

    function removerItem(index) {
        carrinho.splice(index, 1);
        atualizarContador();
        renderizarCarrinho();
    }

    window.adicionarAoCarrinho = function(nome, preco, id, qtdDisponivel) {
        const existente = carrinho.find(i => i.nome === nome);
        const qtdAtual = existente ? existente.quantidade : 0;

        if (qtdDisponivel !== null && qtdDisponivel !== undefined && qtdAtual >= qtdDisponivel) {
            return;
        }

        if (existente) {
            existente.quantidade++;
        } else {
            carrinho.push({
                nome,
                preco: parseFloat(preco) || 0,
                quantidade: 1,
                id: id || null,
                qtdDisponivel: qtdDisponivel || null
            });
        }
        atualizarContador();

        document.querySelectorAll('.btn-adicionar-carrinho').forEach(btn => {
            if (btn.getAttribute('data-nome') === nome) {
                const textoOriginal = btn.textContent;
                btn.textContent = '✅ Adicionado!';
                btn.classList.add('btn-adicionado');
                setTimeout(() => {
                    btn.textContent = textoOriginal;
                    btn.classList.remove('btn-adicionado');
                    if (typeof window._atualizarVitrineSemana === 'function') {
                        window._atualizarVitrineSemana();
                    }
                }, 1300);
            }
        });

        if (typeof window._atualizarVitrineSemana === 'function') {
            setTimeout(window._atualizarVitrineSemana, 1350);
        }
    };

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = String(text ?? '');
        return div.innerHTML;
    }

    // =============================================
    // 2. MODAIS
    // =============================================
    function abrirCarrinho() {
        renderizarCarrinho();
        const modal = document.getElementById('modal-carrinho');
        if (modal) modal.style.display = 'flex';
    }

    function fecharCarrinho() {
        const modal = document.getElementById('modal-carrinho');
        if (modal) modal.style.display = 'none';
    }

    function abrirModalNome() {
        if (carrinho.length === 0) return;
        fecharCarrinho();
        const input = document.getElementById('modal-input-nome');
        if (input) {
            input.value = '';
            input.style.border = '1.5px solid #ddd';
        }
        const modal = document.getElementById('modal-pedido');
        if (modal) {
            modal.style.display = 'flex';
            setTimeout(() => input && input.focus(), 100);
        }
    }

    function fecharModalPedido() {
        const modal = document.getElementById('modal-pedido');
        if (modal) modal.style.display = 'none';
    }

    async function confirmarPedido() {
        const inputNome = document.getElementById('modal-input-nome');
        const nomeCliente = inputNome?.value.trim();
        if (!nomeCliente) {
            if (inputNome) inputNome.style.border = '2px solid #e91e63';
            return;
        }

        const inputFone = document.getElementById('modal-input-whatsapp');
        const telefoneCliente = limparTelefone(inputFone?.value || '');

        const itensSnapshot = [...carrinho];
        const entregaSnapshot = modoEntrega;
        const subtotal = itensSnapshot.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
        const total = entregaSnapshot === 'entregar' ? subtotal + TAXA_ENTREGA : subtotal;

        const linhas = itensSnapshot.map(item =>
            `• ${item.quantidade}x ${item.nome} — ${formatarMoeda(item.preco * item.quantidade)}`
        );
        const entregaInfo = entregaSnapshot === 'entregar'
            ? `\n🚚 *Entrega* (+R$ 5,00)`
            : `\n🏠 *Retirada no local*`;
        const totalLinha = entregaSnapshot === 'entregar'
            ? `\nSubtotal: ${formatarMoeda(subtotal)}\nTaxa de entrega: +R$ 5,00\n*Total: ${formatarMoeda(total)}*`
            : `\n*Total: ${formatarMoeda(total)}*`;
        const mensagem = `Olá Rose! Eu sou *${nomeCliente}* e gostaria de fazer o seguinte pedido:\n\n${linhas.join('\n')}${entregaInfo}${totalLinha}`;

        if (window.db && window.dbMetodos) {
            const { collection, addDoc, serverTimestamp } = window.dbMetodos;
            const dataHora = serverTimestamp();
            const promessas = itensSnapshot.map(item =>
                addDoc(collection(window.db, "pedidos"), {
                    cliente: nomeCliente,
                    telefone: telefoneCliente,
                    produto: `${item.quantidade}x ${item.nome}`,
                    valor: (item.preco * item.quantidade).toFixed(2),
                    entrega: entregaSnapshot,
                    taxaEntrega: entregaSnapshot === 'entregar' ? TAXA_ENTREGA : 0,
                    status: "novo",
                    data: dataHora
                })
            );
            const resultados = await Promise.allSettled(promessas);
            resultados.forEach(r => {
                if (r.status === 'rejected') console.error("Erro ao salvar pedido:", r.reason);
            });
        }

        fecharModalPedido();

        carrinho = [];
        modoEntrega = 'retirar';
        const btnRetirar = document.getElementById('btn-retirar');
        const btnEntregar = document.getElementById('btn-entregar');
        if (btnRetirar) btnRetirar.classList.add('btn-entrega-ativo');
        if (btnEntregar) btnEntregar.classList.remove('btn-entrega-ativo');
        atualizarContador();

        const fone = "5516991839509";
        const urlWhatsApp = `https://wa.me/${fone}?text=${encodeURIComponent(mensagem)}`;
        const novaJanela = window.open(urlWhatsApp, '_blank');
        if (!novaJanela) {
            window.location.href = urlWhatsApp;
        }
    }

    // =============================================
    // 3. CARROSSEL
    // =============================================
    function scrollMenu(direcao) {
        const carrossel = document.getElementById('menuCarrossel');
        if (carrossel && carrossel.firstElementChild) {
            const larguraCard = carrossel.firstElementChild.offsetWidth + 12;
            carrossel.scrollBy({ left: direcao * larguraCard, behavior: 'smooth' });
        }
    }

    function inicializarIndicadores() {
        const carrossel = document.getElementById('menuCarrossel');
        const container = document.getElementById('indicadoresCarrossel');
        if (!carrossel || !container) return;

        const cards = carrossel.querySelectorAll('.card-categoria');
        container.innerHTML = '';
        cards.forEach((_, i) => {
            const dot = document.createElement('div');
            dot.className = 'indicador' + (i === 0 ? ' ativo' : '');
            container.appendChild(dot);
        });

        carrossel.addEventListener('scroll', () => {
            const cardsAtuais = carrossel.querySelectorAll('.card-categoria');
            if (cardsAtuais.length === 0) return;
            const larguraCard = cardsAtuais[0].offsetWidth + 12;
            const index = Math.round(carrossel.scrollLeft / larguraCard);
            container.querySelectorAll('.indicador').forEach((dot, i) => {
                dot.classList.toggle('ativo', i === index);
            });
        });
    }

    // =============================================
    // 4. MODAL DE SENHA ADMIN
    // =============================================
    let adminSection = null;
    const SENHA_CORRETA = "5060";

    function criarModalSenha() {
        const existing = document.getElementById('modal-senha-admin');
        if (existing) existing.remove();

        const modalSenha = document.createElement('div');
        modalSenha.id = 'modal-senha-admin';
        modalSenha.style.cssText = `
            display: none;
            position: fixed;
            top: 0; left: 0;
            width: 100%; height: 100%;
            background: rgba(0,0,0,0.55);
            z-index: 9999;
            justify-content: center;
            align-items: center;
        `;
        modalSenha.innerHTML = `
            <div style="
                background: white;
                border-radius: 16px;
                padding: 32px 28px;
                text-align: center;
                box-shadow: 0 8px 32px rgba(0,0,0,0.25);
                max-width: 300px;
                width: 90%;
            ">
                <div style="font-size: 2rem; margin-bottom: 8px;">🔒</div>
                <h3 style="margin: 0 0 6px; color: #6d4c41; font-size: 1.1rem;">Área Administrativa</h3>
                <p style="margin: 0 0 18px; color: #888; font-size: 0.88rem;">Digite a senha de 4 dígitos</p>
                <input
                    id="input-senha-admin"
                    type="password"
                    inputmode="numeric"
                    maxlength="4"
                    placeholder="• • • •"
                    style="
                        width: 100%;
                        padding: 12px;
                        font-size: 1.6rem;
                        letter-spacing: 0.5rem;
                        text-align: center;
                        border: 2px solid #ddd;
                        border-radius: 10px;
                        outline: none;
                        box-sizing: border-box;
                        margin-bottom: 6px;
                    "
                />
                <p id="msg-senha-errada" style="color: #e91e63; font-size: 0.85rem; min-height: 20px; margin: 4px 0 14px;"></p>
                <div style="display: flex; gap: 10px;">
                    <button id="btn-cancelar-senha" style="
                        flex: 1; padding: 11px; border: 1.5px solid #ddd;
                        border-radius: 10px; background: white; color: #888;
                        font-size: 0.95rem; cursor: pointer;
                    ">Cancelar</button>
                    <button id="btn-confirmar-senha" style="
                        flex: 1; padding: 11px; border: none;
                        border-radius: 10px; background: #6d4c41; color: white;
                        font-size: 0.95rem; font-weight: bold; cursor: pointer;
                    ">Entrar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modalSenha);
        return modalSenha;
    }

    let cliquesAdmin = 0;

    function abrirModalSenha() {
        let modal = document.getElementById('modal-senha-admin');
        if (!modal) modal = criarModalSenha();

        const input = document.getElementById('input-senha-admin');
        const msg = document.getElementById('msg-senha-errada');
        if (input) {
            input.value = '';
            input.style.border = '2px solid #ddd';
        }
        if (msg) msg.textContent = '';
        modal.style.display = 'flex';
        setTimeout(() => input && input.focus(), 150);
    }

    function fecharModalSenha() {
        const modal = document.getElementById('modal-senha-admin');
        if (modal) modal.style.display = 'none';
        cliquesAdmin = 0;
    }

    function verificarSenha() {
        const input = document.getElementById('input-senha-admin');
        const msg = document.getElementById('msg-senha-errada');
        if (input && input.value === SENHA_CORRETA) {
            fecharModalSenha();
            if (adminSection) adminSection.style.display = 'block';
        } else {
            if (input) input.style.border = '2px solid #e91e63';
            if (msg) msg.textContent = '❌ Senha incorreta. Tente novamente.';
            if (input) input.value = '';
            setTimeout(() => input && input.focus(), 100);
        }
    }

    // =============================================
    // 5. FIREBASE E VITRINE
    // =============================================
    function aguardarFirebase() {
        return new Promise((resolve) => {
            if (window.db && window.dbMetodos) {
                resolve();
            } else {
                window.addEventListener('firebase-ready', resolve, { once: true });
            }
        });
    }

    async function inicializarFirebase() {
        await aguardarFirebase();

        if (!window.dbMetodos) {
            console.error("Firebase não disponível");
            return;
        }

        const { collection, addDoc, onSnapshot, deleteDoc, doc, query, orderBy, setDoc, getDoc, updateDoc } = window.dbMetodos;
        const db = window.db;
        const produtosRef = collection(db, "produtos_v2");

        let produtosIdsSemana = [];
        let quantidadesSemana = {};

        async function carregarBanner() {
            try {
                const bannerDoc = await getDoc(doc(db, "configuracoes", "banner"));
                if (bannerDoc.exists()) {
                    const dados = bannerDoc.data();
                    const spanAviso = document.getElementById('texto-aviso');
                    const inputBanner = document.getElementById('textoBanner');
                    const bannerDiv = document.getElementById('banner-aviso');
                    if (spanAviso && dados.texto) spanAviso.textContent = dados.texto;
                    if (inputBanner && dados.texto) inputBanner.value = dados.texto;
                    if (bannerDiv) bannerDiv.style.display = dados.visivel === false ? 'none' : 'flex';
                }
            } catch (e) {
                console.error("Erro ao carregar banner:", e);
            }
        }

        window.salvarBanner = async function() {
            const texto = document.getElementById('textoBanner')?.value.trim();
            if (!texto) {
                alert("Digite uma mensagem para o banner!");
                return;
            }
            try {
                await setDoc(doc(db, "configuracoes", "banner"), { texto, visivel: true });
                const spanAviso = document.getElementById('texto-aviso');
                if (spanAviso) spanAviso.textContent = texto;
                const bannerDiv = document.getElementById('banner-aviso');
                if (bannerDiv) bannerDiv.style.display = 'flex';
                alert("✅ Banner atualizado com sucesso!");
            } catch (e) {
                alert("Erro ao salvar banner.");
            }
        };

        async function carregarProdutosSemana() {
            try {
                const semanaDoc = await getDoc(doc(db, "configuracoes", "produtos_semana"));
                if (semanaDoc.exists()) {
                    produtosIdsSemana = semanaDoc.data().produtosIds || [];
                    quantidadesSemana = semanaDoc.data().quantidades || {};
                }
            } catch (e) {
                console.error("Erro ao carregar produtos da semana:", e);
            }
        }

        window.salvarProdutosSemana = async function() {
            const idsSelecionados = [];
            const quantidadesSalvar = {};
            document.querySelectorAll('.checkbox-produto-semana:checked').forEach(cb => {
                idsSelecionados.push(cb.value);
            });
            document.querySelectorAll('.input-qtd-semana').forEach(inp => {
                const val = parseInt(inp.value, 10);
                if (inp.dataset.id && val > 0) {
                    quantidadesSalvar[inp.dataset.id] = val;
                }
            });

            if (idsSelecionados.length === 0) {
                alert("Selecione pelo menos um produto para aparecer em 'Nesta Semana'");
                return;
            }

            try {
                await setDoc(doc(db, "configuracoes", "produtos_semana"), {
                    produtosIds: idsSelecionados,
                    quantidades: quantidadesSalvar,
                    atualizadoEm: new Date()
                });
                produtosIdsSemana = idsSelecionados;
                quantidadesSemana = quantidadesSalvar;
                const statusSpan = document.getElementById('statusSemana');
                if (statusSpan) {
                    statusSpan.innerHTML = '✅ Salvo!';
                    setTimeout(() => { if (statusSpan) statusSpan.innerHTML = ''; }, 2000);
                }
                inicializarVitrine();
            } catch (e) {
                alert("Erro ao salvar seleção.");
            }
        };

        function carregarListaProdutosAdmin() {
            const container = document.getElementById('lista-produtos-para-semana');
            if (!container) return;

            const q = query(produtosRef, orderBy("dataCriacao", "desc"));

            onSnapshot(q, (snapshot) => {
                if (snapshot.error) {
                    console.error("Erro ao carregar produtos:", snapshot.error);
                    container.innerHTML = '<p style="color:red; text-align:center;">Erro ao carregar produtos. Tente recarregar a página.</p>';
                    return;
                }
                container.innerHTML = '';
                if (snapshot.empty) {
                    container.innerHTML = '<p style="color:#aaa; text-align:center;">Nenhum produto cadastrado ainda.</p>';
                    return;
                }

                const porCategoria = {};
                snapshot.forEach(docSnap => {
                    const p = docSnap.data();
                    const cat = p.categoria || 'OUTROS';
                    if (!porCategoria[cat]) porCategoria[cat] = [];
                    porCategoria[cat].push({ id: docSnap.id, ...p });
                });

                for (const [categoria, produtos] of Object.entries(porCategoria)) {
                    const catDiv = document.createElement('div');
                    catDiv.style.marginBottom = '15px';
                    catDiv.style.borderBottom = '1px solid #eee';
                    catDiv.style.paddingBottom = '10px';

                    const tituloCat = document.createElement('h4');
                    tituloCat.style.margin = '0 0 8px 0';
                    tituloCat.style.color = '#6d4c41';
                    tituloCat.textContent = `📁 ${categoria}`;
                    catDiv.appendChild(tituloCat);

                    produtos.forEach(p => {
                        const precoFormatado = (parseFloat(p.preco) || 0).toFixed(2).replace('.', ',');
                        const qtdSalva = quantidadesSemana[p.id] || '';
                        const label = document.createElement('label');
                        label.className = 'checkbox-produto-item';
                        label.innerHTML = `
                            <input type="checkbox" class="checkbox-produto-semana" value="${p.id}" ${produtosIdsSemana.includes(p.id) ? 'checked' : ''}>
                            <img src="${escapeHtml(p.urlImagem)}" onerror="this.src='https://via.placeholder.com/40'">
                            <div class="info">
                                <div class="nome">${escapeHtml(p.nome)}</div>
                                <div class="preco">R$ ${precoFormatado}</div>
                            </div>
                            <div class="qtd-admin-wrap" onclick="event.preventDefault()">
                                <span class="qtd-admin-label">Qtd:</span>
                                <input type="number" class="input-qtd-semana" data-id="${p.id}" min="1" placeholder="∞" value="${qtdSalva}" title="Quantidade disponível desta semana">
                            </div>
                        `;
                        catDiv.appendChild(label);
                    });
                    container.appendChild(catDiv);
                }
            });
        }

        function carregarListaProdutosGerenciar() {
            const container = document.getElementById('lista-produtos-gerenciar');
            if (!container) return;

            const q = query(produtosRef, orderBy("dataCriacao", "desc"));

            onSnapshot(q, (snapshot) => {
                if (snapshot.error) {
                    console.error("Erro ao carregar produtos:", snapshot.error);
                    container.innerHTML = '<p style="color:red; text-align:center;">Erro ao carregar produtos. Tente recarregar a página.</p>';
                    return;
                }
                container.innerHTML = '';
                if (snapshot.empty) {
                    container.innerHTML = '<p style="color:#aaa; text-align:center;">Nenhum produto cadastrado ainda. Use o formulário acima para adicionar.</p>';
                    return;
                }

                const porCategoria = {};
                snapshot.forEach(docSnap => {
                    const p = docSnap.data();
                    const cat = p.categoria || 'OUTROS';
                    if (!porCategoria[cat]) porCategoria[cat] = [];
                    porCategoria[cat].push({ id: docSnap.id, ...p });
                });

                for (const [categoria, produtos] of Object.entries(porCategoria)) {
                    const catDiv = document.createElement('div');
                    catDiv.style.marginBottom = '15px';
                    catDiv.style.borderBottom = '1px solid #eee';
                    catDiv.style.paddingBottom = '10px';

                    const tituloCat = document.createElement('h4');
                    tituloCat.style.margin = '0 0 8px 0';
                    tituloCat.style.color = '#6d4c41';
                    tituloCat.textContent = `📁 ${categoria}`;
                    catDiv.appendChild(tituloCat);

                    produtos.forEach(p => {
                        const precoFormatado = (parseFloat(p.preco) || 0).toFixed(2).replace('.', ',');
                        const itemDiv = document.createElement('div');
                        itemDiv.style.cssText = `
                            display: flex;
                            align-items: center;
                            gap: 10px;
                            padding: 8px;
                            background: #fafafa;
                            border-radius: 8px;
                            margin-bottom: 8px;
                            border: 1px solid #e0e0e0;
                        `;
                        itemDiv.innerHTML = `
                            <img src="${escapeHtml(p.urlImagem)}"
                                 onerror="this.src='https://via.placeholder.com/50'"
                                 style="width:50px; height:50px; object-fit:cover; border-radius:6px; border:1px solid #ddd;">
                            <div style="flex:1; min-width:0;">
                                <div style="font-weight:bold; color:#333; font-size:0.95rem; margin-bottom:2px;">${escapeHtml(p.nome)}</div>
                                <div style="color:#6d4c41; font-size:0.85rem; font-weight:bold;">R$ ${precoFormatado}</div>
                            </div>
                            <div style="display:flex; gap:6px;">
                                <button onclick="window.editarProduto('${p.id}')"
                                        style="background:#2196F3; color:white; border:none; border-radius:6px; padding:6px 12px; cursor:pointer; font-size:0.85rem; font-weight:bold; display:flex; align-items:center; gap:4px;"
                                        title="Editar produto">
                                    ✏️ Editar
                                </button>
                                <button onclick="window.excluirProduto('${p.id}')"
                                        style="background:#f44336; color:white; border:none; border-radius:6px; padding:6px 12px; cursor:pointer; font-size:0.85rem; font-weight:bold; display:flex; align-items:center; gap:4px;"
                                        title="Excluir produto">
                                    🗑️ Excluir
                                </button>
                            </div>
                        `;
                        catDiv.appendChild(itemDiv);
                    });
                    container.appendChild(catDiv);
                }
            });
        }

        window.excluirProduto = async (id) => {
            if (confirm("Deseja remover este produto da nuvem?")) {
                await deleteDoc(doc(db, "produtos_v2", id));
            }
        };

        window.editarProduto = async (id) => {
            try {
                const produtoDoc = await getDoc(doc(db, "produtos_v2", id));
                if (produtoDoc.exists()) {
                    const produto = produtoDoc.data();
                    document.getElementById('produtoId').value = id;
                    document.getElementById('nome').value = produto.nome;
                    document.getElementById('preco').value = produto.preco;
                    document.getElementById('urlImagem').value = produto.urlImagem;
                    document.getElementById('categoria').value = produto.categoria;

                    const titulo = document.getElementById('titulo-form-produto');
                    if (titulo) titulo.textContent = '✏️ Editar Produto';

                    const btnCancelar = document.getElementById('btnCancelarEdicao');
                    if (btnCancelar) btnCancelar.style.display = 'block';

                    document.getElementById('doceForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            } catch (e) {
                alert("Erro ao carregar produto para edição.");
                console.error(e);
            }
        };

        window.cancelarEdicao = function() {
            document.getElementById('produtoId').value = '';
            document.getElementById('doceForm').reset();

            const titulo = document.getElementById('titulo-form-produto');
            if (titulo) titulo.textContent = '➕ Adicionar Novo Produto';

            const btnCancelar = document.getElementById('btnCancelarEdicao');
            if (btnCancelar) btnCancelar.style.display = 'none';
        };

        function inicializarVitrine() {
            const listas = {
                'PROMOCAO': 'listaPromocoes',
                'SALGADOS': 'listaSalgados',
                'CALDOS': 'listaCaldos',
                'BOLOS': 'listaBolos',
                'DOCES': 'listaDoces',
                'BALAS DE COCO': 'listaBalas',
                'OVOS DE PASCOA': 'listaOvos'
            };

            const q = query(produtosRef, orderBy("dataCriacao", "desc"));

            onSnapshot(q, (snapshot) => {
                Object.values(listas).forEach(id => {
                    const div = document.getElementById(id);
                    if (div) div.innerHTML = '';
                });

                const produtosPorCategoria = {};
                const produtosPorId = {};

                snapshot.forEach((docSnap) => {
                    const p = docSnap.data();
                    const id = docSnap.id;
                    const cat = p.categoria;
                    if (!produtosPorCategoria[cat]) produtosPorCategoria[cat] = [];
                    produtosPorCategoria[cat].push({ id, ...p });
                    produtosPorId[id] = { id, ...p };
                });

                const estaNoModoAdmin = adminSection && adminSection.style.display === 'block';

                for (const [categoria, listaId] of Object.entries(listas)) {
                    const produtos = produtosPorCategoria[categoria] || [];
                    const container = document.getElementById(listaId);
                    if (!container) continue;

                    produtos.forEach(p => {
                        const precoNum = parseFloat(p.preco) || 0;
                        const precoFormatado = precoNum.toFixed(2).replace('.', ',');
                        const nomeJs = String(p.nome || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                        const botoesAdmin = estaNoModoAdmin
                            ? `<div style="position:absolute;top:5px;right:5px;display:flex;gap:4px;z-index:10;">
                                <button class="btn-editar" onclick="window.editarProduto('${p.id}')" style="background:#2196F3;color:white;border:none;border-radius:50%;width:25px;height:25px;cursor:pointer;font-weight:bold;font-size:0.9rem;" title="Editar">✏️</button>
                                <button class="btn-remover" onclick="window.excluirProduto('${p.id}')" style="background:red;color:white;border:none;border-radius:50%;width:25px;height:25px;cursor:pointer;font-weight:bold;" title="Excluir">×</button>
                               </div>`
                            : '';
                        const badgePromocao = p.categoria === 'PROMOCAO'
                            ? `<div style="background:#6d4c41;color:white;font-size:0.75rem;font-weight:bold;padding:4px 10px;text-align:center;">🔥 PROMOÇÃO</div>`
                            : '';

                        const card = document.createElement('div');
                        card.className = 'card';
                        card.style.position = 'relative';
                        card.innerHTML = `
                            ${botoesAdmin}
                            ${badgePromocao}
                            <img src="${escapeHtml(p.urlImagem)}" alt="${escapeHtml(p.nome)}" onerror="this.src='https://via.placeholder.com/300x200?text=Imagem+nao+encontrada'">
                            <div class="card-content">
                                <h3 class="card-name">${escapeHtml(p.nome)}</h3>
                                <p class="card-price">R$ ${precoFormatado}</p>
                                <button
                                    class="btn-whats btn-adicionar-carrinho"
                                    data-nome="${escapeHtml(p.nome)}"
                                    onclick="adicionarAoCarrinho('${nomeJs}', '${precoNum}')">
                                    🛒 Adicionar
                                </button>
                            </div>
                        `;
                        container.appendChild(card);
                    });
                }

                function renderizarVitrineSemana() {
                    const secaoSemana = document.getElementById('secao-promocoes');
                    const containerSemana = document.getElementById('listaPromocoes');

                    if (secaoSemana && containerSemana) {
                        containerSemana.innerHTML = '';

                        const produtosSemana = produtosIdsSemana
                            .map(id => produtosPorId[id])
                            .filter(p => p !== undefined);

                        if (produtosSemana.length === 0) {
                            containerSemana.innerHTML = '<p style="text-align:center;color:#aaa;padding:40px;">Nenhum produto selecionado para esta semana. Acesse o modo Admin e escolha os produtos.</p>';
                        } else {
                            produtosSemana.forEach(p => {
                                const precoNum = parseFloat(p.preco) || 0;
                                const precoFormatado = precoNum.toFixed(2).replace('.', ',');
                                const nomeJs = String(p.nome || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                                const btnExcluir = (adminSection && adminSection.style.display === 'block')
                                    ? `<button class="btn-remover" onclick="window.excluirProduto('${p.id}')" style="position:absolute;top:5px;right:5px;background:red;color:white;border:none;border-radius:50%;width:25px;height:25px;cursor:pointer;z-index:10;font-weight:bold;">×</button>`
                                    : '';

                                const qtdDisponivel = quantidadesSemana[p.id] ? parseInt(quantidadesSemana[p.id], 10) : null;
                                const pedidosItem = carrinho.find(i => i.nome === p.nome);
                                const qtdNoCarrinho = pedidosItem ? pedidosItem.quantidade : 0;
                                const esgotado = qtdDisponivel !== null && qtdNoCarrinho >= qtdDisponivel;

                                const btnAdicionar = esgotado
                                    ? `<button class="btn-whats btn-indisponivel" disabled>Produto Indisponível</button>`
                                    : `<button class="btn-whats btn-adicionar-carrinho" data-nome="${escapeHtml(p.nome)}" data-id="${p.id}" data-qtd-disponivel="${qtdDisponivel !== null ? qtdDisponivel : ''}" onclick="adicionarAoCarrinho('${nomeJs}', '${precoNum}', '${p.id}', ${qtdDisponivel !== null ? qtdDisponivel : 'null'})">🛒 Adicionar</button>`;

                                const card = document.createElement('div');
                                card.className = 'card';
                                card.style.position = 'relative';
                                card.innerHTML = `
                                    ${btnExcluir}
                                    <img src="${escapeHtml(p.urlImagem)}" alt="${escapeHtml(p.nome)}" onerror="this.src='https://via.placeholder.com/300x200?text=Sem+imagem'">
                                    <div class="card-content">
                                        <h3 class="card-name">${escapeHtml(p.nome)}</h3>
                                        <p class="card-price">R$ ${precoFormatado}</p>
                                        ${btnAdicionar}
                                    </div>
                                `;
                                containerSemana.appendChild(card);
                            });
                        }
                        secaoSemana.style.display = 'block';
                        secaoSemana.classList.add('visivel');
                    }
                }

                window._atualizarVitrineSemana = renderizarVitrineSemana;
                renderizarVitrineSemana();
            });
        }

        const doceForm = document.getElementById('doceForm');
        if (doceForm) {
            doceForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const btnSubmit = doceForm.querySelector('button[type="submit"]');
                const textoOriginal = btnSubmit?.textContent || "💾 Salvar Produto";
                const produtoId = document.getElementById('produtoId').value;

                if (btnSubmit) {
                    btnSubmit.disabled = true;
                    btnSubmit.innerText = "Salvando...";
                }

                try {
                    const dadosProduto = {
                        nome: document.getElementById('nome').value,
                        preco: document.getElementById('preco').value,
                        urlImagem: document.getElementById('urlImagem').value,
                        categoria: document.getElementById('categoria').value
                    };

                    if (produtoId) {
                        await updateDoc(doc(db, "produtos_v2", produtoId), dadosProduto);
                        alert("✅ Produto atualizado com sucesso!");
                        window.cancelarEdicao();
                    } else {
                        await addDoc(produtosRef, {
                            ...dadosProduto,
                            dataCriacao: new Date()
                        });
                        doceForm.reset();
                        alert("✅ Produto adicionado com sucesso!");
                    }
                } catch (err) {
                    console.error("Erro ao salvar produto:", err);
                    alert("❌ Erro ao salvar. Verifique a conexão.");
                } finally {
                    if (btnSubmit) {
                        btnSubmit.disabled = false;
                        btnSubmit.innerText = textoOriginal;
                    }
                }
            });
        }

        const btnCancelarEdicao = document.getElementById('btnCancelarEdicao');
        if (btnCancelarEdicao) {
            btnCancelarEdicao.addEventListener('click', window.cancelarEdicao);
        }

        // ========== PEDIDOS ==========
        window.adicionarItemExtraPedido = async function(nomeCliente, telefoneCliente = '') {
            try {
                const tipoRaw = prompt(
                    `Adicionar item extra para ${nomeCliente}:\n1 - Pote\n2 - Sacola Especial\n\nDigite 1 ou 2 (ou o nome do item):`,
                    '1'
                );
                if (tipoRaw === null) return;
                const tipoTrim = tipoRaw.trim();
                let nomeItem = '';
                if (tipoTrim === '1' || tipoTrim.toLowerCase() === 'pote') {
                    nomeItem = '1x Pote';
                } else if (tipoTrim === '2' || tipoTrim.toLowerCase().includes('sacola')) {
                    nomeItem = '1x Sacola Especial';
                } else if (tipoTrim) {
                    nomeItem = /^1x\s+/i.test(tipoTrim) ? tipoTrim : `1x ${tipoTrim}`;
                } else {
                    alert('Informe o item extra.');
                    return;
                }

                const valorRaw = prompt(`Valor para "${nomeItem}" (ex.: 5,00 ou 8.50):`, '0,00');
                if (valorRaw === null) return;
                const valorNum = parseFloat(String(valorRaw).replace(',', '.').replace(/[^\d.]/g, ''));
                if (isNaN(valorNum) || valorNum < 0) {
                    alert('Valor inválido.');
                    return;
                }

                const ts = window.dbMetodos?.serverTimestamp ? window.dbMetodos.serverTimestamp() : new Date();
                await addDoc(collection(db, "pedidos"), {
                    cliente: nomeCliente,
                    telefone: limparTelefone(telefoneCliente),
                    produto: nomeItem,
                    valor: valorNum.toFixed(2),
                    entrega: 'retirar',
                    taxaEntrega: 0,
                    status: 'novo',
                    tipoExtra: true,
                    data: ts
                });
                alert(`✅ ${nomeItem} (${formatarMoeda(valorNum)}) incluído no pedido de ${nomeCliente}!`);
            } catch (e) {
                console.error('Erro ao adicionar item extra:', e);
                alert('❌ Erro ao adicionar item extra.');
            }
        };

        window.marcarComoEntregue = async (id) => {
            await updateDoc(doc(db, "pedidos", id), { status: "concluído" });
        };

        window.excluirPedido = async (id) => {
            if (confirm("Excluir este registro de pedido?")) {
                await deleteDoc(doc(db, "pedidos", id));
            }
        };

        function monitorarPedidos() {
            const q = query(collection(db, "pedidos"), orderBy("data", "desc"));

            onSnapshot(q, (snapshot) => {
                const container = document.getElementById('lista-pedidos-admin');
                if (!container) return;
                container.innerHTML = '';

                if (snapshot.error) {
                    console.error("Erro ao monitorar pedidos:", snapshot.error);
                    container.innerHTML = '<p style="color:red;text-align:center;padding:20px;">Erro ao carregar pedidos.</p>';
                    return;
                }

                if (snapshot.empty) {
                    container.innerHTML = '<p style="color:#aaa;text-align:center;padding:20px;">Nenhum pedido ainda.</p>';
                    return;
                }

                const pedidosPorCliente = {};
                let totalGeral = 0;
                let totalPedidos = 0;

                snapshot.forEach((docSnap) => {
                    const pedido = docSnap.data();
                    const cliente = pedido.cliente || 'Desconhecido';
                    if (!pedidosPorCliente[cliente]) {
                        pedidosPorCliente[cliente] = { total: 0, pedidos: [], telefone: pedido.telefone || '' };
                    }
                    const valor = parseFloat(pedido.valor) || 0;
                    pedidosPorCliente[cliente].total += valor;
                    if (!pedidosPorCliente[cliente].telefone && pedido.telefone) {
                        pedidosPorCliente[cliente].telefone = pedido.telefone;
                    }
                    totalGeral += valor;
                    totalPedidos++;
                    pedidosPorCliente[cliente].pedidos.push({ ...pedido, id: docSnap.id });
                });

                const resumo = document.createElement('div');
                resumo.style.cssText = `
                    background: linear-gradient(135deg, #6d4c41, #5d4037);
                    color: white;
                    border-radius: 12px;
                    padding: 14px 18px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 8px;
                    font-weight: bold;
                    font-size: 0.95rem;
                    flex-wrap: wrap;
                    gap: 8px;
                `;
                resumo.innerHTML = `
                    <span>📊 ${totalPedidos} pedido(s) · ${Object.keys(pedidosPorCliente).length} cliente(s)</span>
                    <span style="font-size:1.1rem; background:rgba(255,255,255,0.2); padding:4px 14px; border-radius:20px;">
                        💰 Total Geral: R$ ${totalGeral.toFixed(2).replace('.', ',')}
                    </span>
                `;
                container.appendChild(resumo);

                Object.entries(pedidosPorCliente).forEach(([nomeCliente, dados]) => {
                    const nomeJs = String(nomeCliente).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                    const foneJs = String(dados.telefone || '').replace(/[^0-9]/g, '');

                    const headerCliente = document.createElement('div');
                    headerCliente.style.cssText = `
                        background: linear-gradient(135deg, #f5f1f0, #faf7f2);
                        border: 1.5px solid #6d4c41;
                        border-radius: 10px;
                        padding: 10px 14px;
                        margin-top: 14px;
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        flex-wrap: wrap;
                        gap: 8px;
                    `;
                    headerCliente.innerHTML = `
                        <span style="font-weight:bold; color:#6d4c41; font-size:1rem;">👤 ${escapeHtml(nomeCliente)}</span>
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            <button type="button" onclick="window.adicionarItemExtraPedido('${nomeJs}', '${foneJs}')"
                                    style="background:#8d6e63; color:white; border:none; padding:4px 10px; border-radius:14px; font-size:0.8rem; cursor:pointer; font-weight:bold;">
                                ➕ Pote / Sacola
                            </button>
                            <button type="button" onclick="window.gerarRelatorioCliente('${nomeJs}', '${foneJs}')"
                                    style="background:#6d4c41; color:white; border:none; padding:4px 10px; border-radius:14px; font-size:0.8rem; cursor:pointer; font-weight:bold;">
                                📄 Relatório
                            </button>
                            <span style="background:#5d4037; color:white; padding:4px 14px; border-radius:20px; font-size:0.9rem; font-weight:bold;">
                                Subtotal: R$ ${dados.total.toFixed(2).replace('.', ',')}
                            </span>
                        </div>
                    `;
                    container.appendChild(headerCliente);

                    dados.pedidos.forEach((pedido) => {
                        const id = pedido.id;
                        const dataFormata = pedido.data && typeof pedido.data.toDate === 'function'
                            ? pedido.data.toDate().toLocaleString('pt-BR')
                            : 'Processando...';
                        const valorFormatado = pedido.valor
                            ? `R$ ${(parseFloat(pedido.valor) || 0).toFixed(2).replace('.', ',')}`
                            : '—';
                        const isNovo = pedido.status === 'novo';

                        const cardPedido = document.createElement('div');
                        cardPedido.style.cssText = `
                            padding: 10px 14px;
                            border-left: 5px solid ${isNovo ? '#6d4c41' : '#25d366'};
                            background: #f9f9f9;
                            border-radius: 0 8px 8px 0;
                            margin-top: 6px;
                            margin-left: 10px;
                            box-shadow: 2px 2px 5px rgba(0,0,0,0.05);
                        `;
                        cardPedido.innerHTML = `
                            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                                <div>
                                    <span style="color:#6d4c41; font-weight:bold;">${escapeHtml(pedido.produto)}</span>
                                    <span style="margin-left:8px; background:#fff3e0; color:#6d4c41; border:1px solid #d4a574; padding:2px 10px; border-radius:20px; font-size:0.85rem; font-weight:bold;">
                                        ${valorFormatado}
                                    </span><br>
                                    <small style="color:#888;">
                                        ${dataFormata} · Status:
                                        <b style="color:${isNovo ? '#6d4c41' : '#25d366'}">${escapeHtml(pedido.status)}</b>
                                    </small>
                                </div>
                                <div style="display:flex; align-items:center; gap:8px;">
                                    ${isNovo
                                        ? `<button onclick="window.marcarComoEntregue('${id}')" style="background:#25d366; color:white; border:none; padding:5px 12px; border-radius:5px; cursor:pointer; font-size:0.85rem;">✅ Concluir</button>`
                                        : ''}
                                    <button onclick="window.excluirPedido('${id}')" style="background:none; border:none; color:red; cursor:pointer; font-size:1.1rem;">🗑️</button>
                                </div>
                            </div>
                        `;
                        container.appendChild(cardPedido);
                    });
                });
            });
        }

        // ========== INICIALIZAÇÃO ==========
        await carregarProdutosSemana();
        carregarBanner();
        inicializarVitrine();
        carregarListaProdutosAdmin();
        carregarListaProdutosGerenciar();
        monitorarPedidos();

        const btnSalvar = document.getElementById('btnSalvarProdutosSemana');
        if (btnSalvar) btnSalvar.addEventListener('click', window.salvarProdutosSemana);

        const salvarBannerBtn = document.getElementById('salvarBannerBtn');
        if (salvarBannerBtn) salvarBannerBtn.addEventListener('click', window.salvarBanner);

        const ocultarBannerBtn = document.getElementById('ocultarBannerBtn');
        if (ocultarBannerBtn) {
            ocultarBannerBtn.addEventListener('click', () => {
                const banner = document.getElementById('banner-aviso');
                if (banner) banner.style.display = 'none';
            });
        }

        const mostrarBannerBtn = document.getElementById('mostrarBannerBtn');
        if (mostrarBannerBtn) {
            mostrarBannerBtn.addEventListener('click', () => {
                const banner = document.getElementById('banner-aviso');
                if (banner) banner.style.display = 'flex';
            });
        }
    }

    // =============================================
    // 6. EVENT LISTENERS
    // =============================================
    const setaEsq = document.getElementById('seta-esq');
    const setaDir = document.getElementById('seta-dir');
    if (setaEsq) setaEsq.addEventListener('click', () => scrollMenu(-1));
    if (setaDir) setaDir.addEventListener('click', () => scrollMenu(1));

    document.querySelectorAll('.btn-filtro').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const elemento = document.getElementById(targetId);
            if (!elemento) return;

            if (targetId === 'secao-promocoes') {
                elemento.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
            }

            if (elemento.classList.contains('visivel')) {
                elemento.classList.remove('visivel');
                elemento.style.display = 'none';
            } else {
                elemento.classList.add('visivel');
                elemento.style.display = 'block';
                setTimeout(() => {
                    elemento.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
            }
        });
    });

    const btnCarrinho = document.getElementById('btn-carrinho-flutuante');
    if (btnCarrinho) btnCarrinho.addEventListener('click', abrirCarrinho);

    const btnFecharCarrinho = document.getElementById('fechar-carrinho');
    if (btnFecharCarrinho) btnFecharCarrinho.addEventListener('click', fecharCarrinho);

    const modalCarrinho = document.getElementById('modal-carrinho');
    if (modalCarrinho) {
        modalCarrinho.addEventListener('click', (e) => {
            if (e.target === modalCarrinho) fecharCarrinho();
        });
    }

    const btnRetirar = document.getElementById('btn-retirar');
    const btnEntregar = document.getElementById('btn-entregar');
    if (btnRetirar) {
        btnRetirar.addEventListener('click', () => {
            modoEntrega = 'retirar';
            btnRetirar.classList.add('btn-entrega-ativo');
            btnEntregar.classList.remove('btn-entrega-ativo');
            renderizarCarrinho();
        });
    }
    if (btnEntregar) {
        btnEntregar.addEventListener('click', () => {
            modoEntrega = 'entregar';
            btnEntregar.classList.add('btn-entrega-ativo');
            btnRetirar.classList.remove('btn-entrega-ativo');
            renderizarCarrinho();
        });
    }

    const modalBtnCancelar = document.getElementById('modal-btn-cancelar');
    if (modalBtnCancelar) modalBtnCancelar.addEventListener('click', fecharModalPedido);

    const modalBtnConfirmar = document.getElementById('modal-btn-confirmar');
    if (modalBtnConfirmar) modalBtnConfirmar.addEventListener('click', confirmarPedido);

    const btnFinalizar = document.getElementById('btn-finalizar-pedido');
    if (btnFinalizar) btnFinalizar.addEventListener('click', abrirModalNome);

    const fecharAviso = document.getElementById('fechar-aviso');
    if (fecharAviso) {
        fecharAviso.addEventListener('click', () => {
            const banner = document.getElementById('banner-aviso');
            if (banner) banner.style.display = 'none';
        });
    }

    const titulo = document.getElementById('titulo-principal');
    adminSection = document.getElementById('admin-section');

    if (titulo) {
        titulo.addEventListener('click', () => {
            cliquesAdmin++;
            if (cliquesAdmin === 3) {
                abrirModalSenha();
                cliquesAdmin = 0;
            }
        });
    }

    document.addEventListener('click', (e) => {
        if (e.target.id === 'btn-confirmar-senha') verificarSenha();
        if (e.target.id === 'btn-cancelar-senha') fecharModalSenha();
    });

    const inputSenha = document.getElementById('input-senha-admin');
    if (inputSenha) {
        inputSenha.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') verificarSenha();
        });
    }

    // =============================================
    // 7. RELATÓRIO INDIVIDUAL + SELEÇÃO MÚLTIPLA + TOTAL
    // =============================================
    async function buscarPedidosAgrupados() {
        if (!window.db || !window.dbMetodos) {
            alert('Firebase não está disponível');
            return null;
        }

        const { collection, query, orderBy, getDocs } = window.dbMetodos;
        const q = query(collection(window.db, "pedidos"), orderBy("data", "desc"));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            alert('Não há pedidos para gerar relatório.');
            return null;
        }

        const pedidosPorCliente = {};
        let totalGeral = 0;

        snapshot.forEach((docSnap) => {
            const pedido = docSnap.data();
            const cliente = pedido.cliente || 'Desconhecido';
            const valor = parseFloat(pedido.valor) || 0;

            if (!pedidosPorCliente[cliente]) {
                pedidosPorCliente[cliente] = {
                    pedidos: [],
                    total: 0,
                    telefone: pedido.telefone || ''
                };
            }
            if (!pedidosPorCliente[cliente].telefone && pedido.telefone) {
                pedidosPorCliente[cliente].telefone = pedido.telefone;
            }

            pedidosPorCliente[cliente].pedidos.push({
                produto: pedido.produto,
                valor,
                entrega: pedido.entrega || 'retirar',
                data: pedido.data && typeof pedido.data.toDate === 'function' ? pedido.data.toDate() : new Date(),
                status: pedido.status || 'novo'
            });

            pedidosPorCliente[cliente].total += valor;
            totalGeral += valor;
        });

        return { pedidosPorCliente, totalGeral, totalPedidos: snapshot.size };
    }

    function abrirJanelaHtml(html) {
        const janela = window.open('', '_blank');
        if (janela) {
            janela.document.write(html);
            janela.document.close();
        } else {
            alert('Por favor, permita pop-ups para visualizar o relatório.');
        }
    }

    async function abrirJanelaRelatorio(clienteInicial = '', telefoneInicial = '', modoInicial = 'individual') {
        try {
            const dados = await buscarPedidosAgrupados();
            if (!dados) return;

            const { pedidosPorCliente } = dados;
            const nomesClientes = Object.keys(pedidosPorCliente);
            const clienteSelecionado = (clienteInicial && pedidosPorCliente[clienteInicial])
                ? clienteInicial
                : nomesClientes[0];

            const dadosJson = JSON.stringify(pedidosPorCliente).replace(/</g, '\\u003c');
            const foneInicialLimpo = limparTelefone(telefoneInicial || pedidosPorCliente[clienteSelecionado]?.telefone || '');

            const htmlRelatorio = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Relatório de Pedidos - Delícias da Tia Rose</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; background: #f5f1f0; }
        .container { max-width: 860px; margin: 0 auto; background: white; padding: 24px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 3px solid #6d4c41; }
        .header h1 { color: #6d4c41; font-size: 1.7rem; margin-bottom: 4px; }
        .header p { color: #666; font-size: 0.88rem; }

        .abas-modo { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
        .aba-btn {
            border: 1.5px solid #6d4c41;
            background: #fff;
            color: #6d4c41;
            padding: 8px 14px;
            border-radius: 10px;
            font-size: 0.88rem;
            font-weight: bold;
            cursor: pointer;
        }
        .aba-btn.ativa { background: #6d4c41; color: #fff; }

        .barra-controles {
            background: #faf7f2;
            border: 1.5px solid #d4a574;
            border-radius: 12px;
            padding: 14px;
            margin-bottom: 18px;
        }
        .grid-individual { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
        .barra-controles label { display: block; font-size: 0.8rem; font-weight: bold; color: #6d4c41; margin-bottom: 4px; }
        .barra-controles select, .barra-controles input[type="tel"] {
            width: 100%; padding: 9px 10px; border: 1.5px solid #ccc;
            border-radius: 8px; font-size: 0.92rem; background: white;
        }

        .painel-selecao {
            background: #fff;
            border: 1px solid #e0d2cc;
            border-radius: 10px;
            padding: 12px;
            margin-bottom: 10px;
        }
        .selecao-topo {
            display: flex; flex-wrap: wrap; justify-content: space-between;
            align-items: center; gap: 8px; margin-bottom: 10px;
        }
        .selecao-acoes { display: flex; flex-wrap: wrap; gap: 6px; }
        .btn-mini {
            border: 1px solid #6d4c41; background: #faf7f2; color: #6d4c41;
            padding: 5px 10px; border-radius: 7px; font-size: 0.8rem; font-weight: bold; cursor: pointer;
        }
        .lista-checks {
            display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
            gap: 6px; max-height: 210px; overflow-y: auto; padding-right: 4px;
        }
        .check-item {
            display: flex; align-items: center; gap: 7px; padding: 6px 8px;
            border: 1px solid #eee; border-radius: 8px; background: #fafafa;
            font-size: 0.86rem; cursor: pointer;
        }
        .check-item input { accent-color: #6d4c41; cursor: pointer; }
        .check-item .sub { margin-left: auto; color: #6d4c41; font-weight: bold; font-size: 0.78rem; }

        .acoes { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
        button.acao {
            border: none; padding: 10px 16px; border-radius: 8px;
            font-size: 0.92rem; font-weight: bold; cursor: pointer; color: white;
        }
        .btn-whats { background: linear-gradient(135deg, #25d366, #1da851); flex: 1; min-width: 220px; }
        .btn-print { background: #6d4c41; }
        .btn-copy  { background: #5d4037; }

        .resumo-barra {
            background: linear-gradient(135deg, #6d4c41, #5d4037);
            color: #fff; padding: 10px 16px; border-radius: 10px;
            margin-bottom: 14px; display: flex; justify-content: space-between;
            align-items: center; flex-wrap: wrap; gap: 8px; font-weight: bold; font-size: 0.92rem;
        }
        .card-cliente {
            border: 1.5px solid #e8ddd9; border-radius: 12px;
            padding: 16px; background: #fff; margin-bottom: 12px;
        }
        .cliente-topo {
            display: flex; justify-content: space-between; align-items: center;
            flex-wrap: wrap; gap: 8px; margin-bottom: 10px; padding-bottom: 8px;
            border-bottom: 1px dashed #d4a574;
        }
        .cliente-nome { font-size: 1.1rem; font-weight: bold; color: #6d4c41; }
        .badge-total { background: #6d4c41; color: white; padding: 4px 14px; border-radius: 20px; font-weight: bold; font-size: 0.88rem; }
        table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
        th { background: #faf7f2; color: #6d4c41; text-align: left; padding: 7px 8px; border-bottom: 2px solid #6d4c41; }
        td { padding: 7px 8px; border-bottom: 1px solid #eee; color: #333; }
        .rodape { margin-top: 16px; text-align: center; color: #888; font-size: 0.82rem; }

        @media print {
            body { background: white; padding: 0; }
            .container { box-shadow: none; border-radius: 0; }
            .abas-modo, .barra-controles { display: none; }
        }
        @media (max-width: 600px) { .grid-individual { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
<div class="container">
    <div class="header">
        <h1>🌸 Delícias da Tia Rose</h1>
        <p>Relatório de Pedidos · ${new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
    </div>

    <div class="abas-modo">
        <button type="button" class="aba-btn" id="abaIndividual">👤 Individual (WhatsApp)</button>
        <button type="button" class="aba-btn" id="abaSelecao">☑️ Selecionar Clientes</button>
        <button type="button" class="aba-btn" id="abaTotal">📊 Total (Todos os Clientes)</button>
    </div>

    <div class="barra-controles">
        <div id="blocoIndividual">
            <div class="grid-individual">
                <div>
                    <label for="selectCliente">👤 Selecionar Cliente</label>
                    <select id="selectCliente"></select>
                </div>
                <div>
                    <label for="inputFoneCliente">📱 WhatsApp do Cliente (DDD + Número)</label>
                    <input id="inputFoneCliente" type="tel" placeholder="Ex.: 16991234567" value="${foneInicialLimpo}">
                </div>
            </div>
        </div>

        <div id="blocoSelecao" style="display:none;">
            <div class="painel-selecao">
                <div class="selecao-topo">
                    <strong id="contadorSelecao" style="color:#6d4c41; font-size:0.9rem;">0 cliente(s) selecionado(s)</strong>
                    <div class="selecao-acoes">
                        <button type="button" class="btn-mini" id="btnSelecionarTodos">✅ Selecionar Todos</button>
                        <button type="button" class="btn-mini" id="btnLimparSelecao">⬜ Limpar</button>
                    </div>
                </div>
                <div class="lista-checks" id="listaChecksClientes"></div>
            </div>
        </div>

        <div class="acoes">
            <button type="button" class="acao btn-whats" id="btnEnviarWhats">📲 Enviar para WhatsApp Selecionado</button>
            <button type="button" class="acao btn-copy" id="btnCopiarTexto">📋 Copiar Resumo</button>
            <button type="button" class="acao btn-print" onclick="window.print()">🖨️ Imprimir / PDF</button>
        </div>
    </div>

    <div id="resumoRelatorio" class="resumo-barra" style="display:none;"></div>
    <div id="areaRelatorio"></div>

    <div class="rodape">Relatório gerado automaticamente · Delícias da Tia Rose ❤️</div>
</div>

<script>
    const DADOS = ${dadosJson};
    const NOMES = Object.keys(DADOS);
    let modoAtual = ${JSON.stringify(modoInicial)};
    let selecionados = new Set(NOMES);

    const select = document.getElementById('selectCliente');
    const inputFone = document.getElementById('inputFoneCliente');
    const blocoInd = document.getElementById('blocoIndividual');
    const blocoSel = document.getElementById('blocoSelecao');
    const listaChecks = document.getElementById('listaChecksClientes');
    const contadorSel = document.getElementById('contadorSelecao');
    const resumoBarra = document.getElementById('resumoRelatorio');
    const area = document.getElementById('areaRelatorio');
    const btnEnviarWhats = document.getElementById('btnEnviarWhats');

    function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
    }
    function fmtMoeda(v) { return 'R$ ' + (Number(v) || 0).toFixed(2).replace('.', ','); }
    function limparFone(f) {
        const d = String(f || '').replace(/\\D/g, '');
        if (!d) return '';
        if (d.startsWith('55') && d.length >= 12) return d;
        if (d.length === 10 || d.length === 11) return '55' + d;
        return d;
    }

    function montarTextoCliente(nome, info) {
        const linhas = info.pedidos.map(p =>
            '• ' + p.produto + ' — ' + fmtMoeda(p.valor)
        );
        return ['🌸 *Delícias da Tia Rose — Relatório Individual*', '👤 Cliente: *' + nome + '*', '', ...linhas, '', '💰 *Total: ' + fmtMoeda(info.total) + '*'].join('\\n');
    }

    function montarTextoGrupo(listaNomes, titulo) {
        const partes = ['🌸 *Delícias da Tia Rose — ' + titulo + '*', ''];
        let soma = 0;
        listaNomes.forEach(nome => {
            const info = DADOS[nome];
            if (!info) return;
            soma += info.total;
            partes.push('👤 *' + nome + '* (' + fmtMoeda(info.total) + ')');
            info.pedidos.forEach(p => partes.push('  • ' + p.produto + ' — ' + fmtMoeda(p.valor)));
        });
        partes.push('', '💰 *Total Geral: ' + fmtMoeda(soma) + '*');
        return partes.join('\\n');
    }

    function renderCardCliente(nome, info) {
        const linhasHtml = info.pedidos.map(p => {
            const dt = p.data ? new Date(p.data).toLocaleString('pt-BR') : '—';
            return '<tr><td>' + esc(p.produto) + '</td><td>' + esc(p.status) + '</td><td>' + esc(dt) + '</td><td style="text-align:right;font-weight:bold;">' + fmtMoeda(p.valor) + '</td></tr>';
        }).join('');
        return '<div class="card-cliente"><div class="cliente-topo"><div class="cliente-nome">👤 ' + esc(nome) + '</div><div class="badge-total">Subtotal: ' + fmtMoeda(info.total) + '</div></div><table><thead><tr><th>Produto</th><th>Status</th><th>Data</th><th style="text-align:right;">Valor</th></tr></thead><tbody>' + linhasHtml + '</tbody></table></div>';
    }

    function atualizarAbas() {
        document.getElementById('abaIndividual').classList.toggle('ativa', modoAtual === 'individual');
        document.getElementById('abaSelecao').classList.toggle('ativa', modoAtual === 'selecao');
        document.getElementById('abaTotal').classList.toggle('ativa', modoAtual === 'total');

        blocoInd.style.display = modoAtual === 'individual' ? 'block' : 'none';
        blocoSel.style.display = modoAtual === 'selecao' ? 'block' : 'none';
        btnEnviarWhats.style.display = modoAtual === 'individual' ? 'inline-block' : 'none';
    }

    function atualizarContadorSelecao() {
        let soma = 0;
        selecionados.forEach(n => { if (DADOS[n]) soma += DADOS[n].total; });
        contadorSel.textContent = selecionados.size + ' de ' + NOMES.length + ' cliente(s) selecionado(s) · ' + fmtMoeda(soma);
    }

    function renderizarChecks() {
        listaChecks.innerHTML = '';
        NOMES.forEach(nome => {
            const info = DADOS[nome];
            const lbl = document.createElement('label');
            lbl.className = 'check-item';
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = selecionados.has(nome);
            cb.addEventListener('change', () => {
                if (cb.checked) selecionados.add(nome);
                else selecionados.delete(nome);
                atualizarContadorSelecao();
                if (modoAtual === 'selecao') renderizarArea();
            });
            lbl.appendChild(cb);
            lbl.appendChild(document.createTextNode(nome));
            const span = document.createElement('span');
            span.className = 'sub';
            span.textContent = fmtMoeda(info.total);
            lbl.appendChild(span);
            listaChecks.appendChild(lbl);
        });
        atualizarContadorSelecao();
    }

    function renderizarArea() {
        atualizarAbas();
        if (modoAtual === 'individual') {
            const nome = select.value;
            const info = DADOS[nome];
            if (!info) return;
            if (!inputFone.dataset.editado && info.telefone) inputFone.value = limparFone(info.telefone);
            resumoBarra.style.display = 'none';
            area.innerHTML = renderCardCliente(nome, info);
            return;
        }

        const lista = modoAtual === 'total' ? NOMES : NOMES.filter(n => selecionados.has(n));
        if (lista.length === 0) {
            resumoBarra.style.display = 'none';
            area.innerHTML = '<div class="card-cliente" style="text-align:center;color:#888;">Selecione ao menos um cliente acima para visualizar o relatório.</div>';
            return;
        }

        let totalPedidos = 0;
        let soma = 0;
        lista.forEach(n => {
            totalPedidos += DADOS[n].pedidos.length;
            soma += DADOS[n].total;
        });

        resumoBarra.style.display = 'flex';
        resumoBarra.innerHTML = '<span>' + (modoAtual === 'total' ? '📊 Total Geral (Todos os Clientes)' : '☑️ Clientes Selecionados') + ' · ' + totalPedidos + ' pedido(s) · ' + lista.length + ' cliente(s)</span><span>💰 Total: ' + fmtMoeda(soma) + '</span>';
        area.innerHTML = lista.map(n => renderCardCliente(n, DADOS[n])).join('');
    }

    NOMES.forEach(nome => {
        const opt = document.createElement('option');
        opt.value = nome;
        opt.textContent = nome + ' (' + fmtMoeda(DADOS[nome].total) + ')';
        select.appendChild(opt);
    });
    select.value = ${JSON.stringify(clienteSelecionado)};

    document.getElementById('abaIndividual').addEventListener('click', () => { modoAtual = 'individual'; renderizarArea(); });
    document.getElementById('abaSelecao').addEventListener('click', () => { modoAtual = 'selecao'; renderizarChecks(); renderizarArea(); });
    document.getElementById('abaTotal').addEventListener('click', () => {
        selecionados = new Set(NOMES);
        modoAtual = 'total';
        renderizarChecks();
        renderizarArea();
    });

    document.getElementById('btnSelecionarTodos').addEventListener('click', () => {
        selecionados = new Set(NOMES);
        renderizarChecks();
        renderizarArea();
    });
    document.getElementById('btnLimparSelecao').addEventListener('click', () => {
        selecionados.clear();
        renderizarChecks();
        renderizarArea();
    });

    inputFone.addEventListener('input', () => { inputFone.dataset.editado = '1'; });
    select.addEventListener('change', () => { delete inputFone.dataset.editado; renderizarArea(); });

    btnEnviarWhats.addEventListener('click', () => {
        const fone = limparFone(inputFone.value);
        if (!fone) { alert('Digite o número de WhatsApp do cliente (com DDD).'); inputFone.focus(); return; }
        const nome = select.value;
        window.open('https://wa.me/' + fone + '?text=' + encodeURIComponent(montarTextoCliente(nome, DADOS[nome])), '_blank');
    });

    document.getElementById('btnCopiarTexto').addEventListener('click', async () => {
        let texto = '';
        if (modoAtual === 'individual') {
            const nome = select.value;
            texto = montarTextoCliente(nome, DADOS[nome]);
        } else if (modoAtual === 'total') {
            texto = montarTextoGrupo(NOMES, 'Relatório Total');
        } else {
            const lista = NOMES.filter(n => selecionados.has(n));
            if (lista.length === 0) { alert('Selecione ao menos um cliente.'); return; }
            texto = montarTextoGrupo(lista, 'Relatório Selecionado');
        }
        try { await navigator.clipboard.writeText(texto); alert('✅ Resumo copiado!'); }
        catch (e) { alert('Não foi possível copiar automaticamente.'); }
    });

    renderizarChecks();
    renderizarArea();
<\/script>
</body>
</html>`;
            abrirJanelaHtml(htmlRelatorio);
        } catch (error) {
            console.error('Erro ao gerar relatório:', error);
            alert('Erro ao gerar relatório. Tente novamente.');
        }
    }

    // Botão "Relatório" de cada cliente -> abre direto no modo Individual com o cliente já selecionado
    window.gerarRelatorioCliente = function(nomeCliente = '', telefone = '') {
        abrirJanelaRelatorio(nomeCliente, telefone, 'individual');
    };

    // Botão "Gerar Relatório" do topo -> abre a janela com seletor individual + seleção múltipla + total
    window.gerarRelatorio = function() {
        abrirJanelaRelatorio('', '', 'individual');
    };

    const btnGerarRelatorio = document.getElementById('btnGerarRelatorio');
    if (btnGerarRelatorio) {
        btnGerarRelatorio.addEventListener('click', () => window.gerarRelatorio());
    }

    const btnGerarRelatorioCliente = document.getElementById('btnGerarRelatorioCliente');
    if (btnGerarRelatorioCliente) {
        btnGerarRelatorioCliente.addEventListener('click', () => window.gerarRelatorioCliente());
    }

    // Inicializar Firebase e carrossel
    inicializarFirebase();
    inicializarIndicadores();

    // =============================================
    // 8. PRINT E COMPARTILHAMENTO DE PRODUTOS DA SEMANA
    // =============================================
    let imagemCapturada = null;

    window.abrirPrintSemana = function() {
        const modal = document.getElementById('modal-print-semana');
        const conteudo = document.getElementById('conteudo-print-semana');
        if (!modal || !conteudo) return;

        const listaPromocoes = document.getElementById('listaPromocoes');
        if (!listaPromocoes || !listaPromocoes.querySelector('.card')) {
            alert('Nenhum produto selecionado para esta semana.');
            return;
        }

        const produtos = [];
        listaPromocoes.querySelectorAll('.card').forEach(card => {
            const nome = card.querySelector('.card-name')?.textContent || 'Produto';
            const preco = card.querySelector('.card-price')?.textContent || 'R$ 0,00';
            const img = card.querySelector('img')?.src || '';
            produtos.push({ nome, preco, img });
        });

        const dataAtual = new Date().toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        }).replace(/^[a-z]/, c => c.toUpperCase());

        const htmlProdutos = produtos.map(p => `
            <div style="display: flex; gap: 12px; margin-bottom: 12px; background: white; padding: 12px; border-radius: 10px; border: 1px solid #e0e0e0;">
                <img src="${escapeHtml(p.img)}" alt="" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                <div style="flex: 1;">
                    <div style="font-weight: bold; color: #333; margin-bottom: 4px;">${escapeHtml(p.nome)}</div>
                    <div style="color: #6d4c41; font-weight: bold; font-size: 1rem;">${escapeHtml(p.preco)}</div>
                </div>
            </div>
        `).join('');

        conteudo.innerHTML = `
            <div style="text-align: center; margin-bottom: 24px;">
                <img src="logo.png" alt="Logo" style="width: 60px; height: 60px; margin-bottom: 12px; object-fit: contain;">
                <h2 style="color: #6d4c41; margin: 0 0 8px; font-size: 1.4rem;">🌸 Delícias da Tia Rose</h2>
                <p style="color: #888; margin: 0; font-size: 0.9rem;">Doces feitos com amor</p>
            </div>
            
            <div style="background: linear-gradient(135deg, #6d4c41, #5d4037); color: white; padding: 12px; border-radius: 12px; text-align: center; margin-bottom: 20px;">
                <div style="font-size: 1.2rem; font-weight: bold; margin-bottom: 4px;">🔥 Nesta Semana</div>
                <div style="font-size: 0.9rem;">${dataAtual}</div>
            </div>
            
            <div style="margin-bottom: 20px;">
                ${htmlProdutos}
            </div>
            
            <div style="background: #faf7f2; padding: 14px; border-radius: 10px; border: 2px solid #6d4c41; margin-bottom: 16px; text-align: center;">
                <div style="font-size: 1.1rem; font-weight: bold; color: #6d4c41; margin-bottom: 8px;">📞 Para Pedir!</div>
                <div style="color: #333; font-size: 0.95rem; margin-bottom: 6px;">
                    <strong>Rose</strong> 🌸
                </div>
                <div style="color: #25d366; font-weight: bold; font-size: 1rem; margin-bottom: 8px;">
                    WhatsApp: <strong>(16) 99183-9509</strong>
                </div>
                <div style="font-size: 0.85rem; color: #666;">
                    📱 <u>Baixe nosso App!</u>
                </div>
            </div>
            
            <div style="text-align: center; font-size: 0.8rem; color: #aaa;">
                Compartilhado em ${dataAtual}
            </div>
        `;

        const estaNoModoAdmin = adminSection && adminSection.style.display === 'block';
        const btnCompartilhar = document.getElementById('btn-compartilhar-contatos');
        if (btnCompartilhar) {
            btnCompartilhar.style.display = estaNoModoAdmin ? 'flex' : 'none';
        }

        modal.style.display = 'flex';
    };

    window.capturarImagemPrint = async function() {
        const conteudo = document.getElementById('conteudo-print-semana');
        if (!conteudo) return false;

        const btnCapturar = document.getElementById('btn-salvar-imagem');
        const textOriginal = btnCapturar?.textContent || '⬇️ Salvar Imagem';

        try {
            if (btnCapturar) {
                btnCapturar.disabled = true;
                btnCapturar.textContent = '⏳ Capturando...';
            }

            const canvas = await html2canvas(conteudo, {
                backgroundColor: '#faf7f2',
                scale: 2,
                logging: false,
                useCORS: true,
                windowHeight: conteudo.scrollHeight
            });

            imagemCapturada = canvas;
            return true;
        } catch (error) {
            console.error('Erro ao capturar imagem:', error);
            alert('Erro ao gerar imagem. Tente novamente.');
            return false;
        } finally {
            if (btnCapturar) {
                btnCapturar.disabled = false;
                btnCapturar.textContent = textOriginal;
            }
        }
    };

    window.salvarImagemPrint = async function() {
        if (!imagemCapturada) {
            const capturou = await window.capturarImagemPrint();
            if (!capturou) return;
        }

        imagemCapturada.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Delicias-Tia-Rose-${new Date().getTime()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        });
    };

    window.compartilharImagemContatos = async function() {
        if (!imagemCapturada) {
            const capturou = await window.capturarImagemPrint();
            if (!capturou) return;
        }

        imagemCapturada.toBlob(async (blob) => {
            if (!blob) return;
            try {
                if (navigator.share) {
                    const arquivo = new File([blob], `Delicias-Tia-Rose-${new Date().getTime()}.png`, { type: 'image/png' });
                    await navigator.share({
                        title: '🌸 Delícias da Tia Rose',
                        text: 'Confira os produtos desta semana! Feitos com amor pela Rose 💕',
                        files: [arquivo]
                    });
                    setTimeout(() => {
                        const modal1 = document.getElementById('modal-print-semana');
                        if (modal1) modal1.style.display = 'none';
                    }, 500);
                } else {
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `Delicias-Tia-Rose-${new Date().getTime()}.png`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                    alert('✅ Imagem baixada! Você pode compartilhá-la manualmente no WhatsApp.');
                }
            } catch (error) {
                console.error('Erro ao compartilhar:', error);
                alert('Erro ao compartilhar. Tente novamente.');
            }
        });
    };

    window.enviarPrintWhatsApp = async function() {
        if (!imagemCapturada) {
            const capturou = await window.capturarImagemPrint();
            if (!capturou) return;
        }

        const modal = document.getElementById('modal-escolher-whatsapp');
        if (modal) modal.style.display = 'flex';
    };

    window.enviarParaRose = async function() {
        const mensagem = `
🌸 *Delícias da Tia Rose* - Nesta Semana!

Confira os produtos desta semana e faça seu pedido! 😋

📱 *Link do App:* https://ricardoinvestoption-lang.github.io/delicias-tia-rose/

Ou entre em contato:
📞 WhatsApp: (16) 99183-9509
✨ Rose - Seus doces feitos com amor!
        `.trim();

        const fone = "5516991839509";
        window.open(`https://wa.me/${fone}?text=${encodeURIComponent(mensagem)}`, '_blank');

        setTimeout(() => {
            const modal1 = document.getElementById('modal-print-semana');
            const modal2 = document.getElementById('modal-escolher-whatsapp');
            if (modal1) modal1.style.display = 'none';
            if (modal2) modal2.style.display = 'none';
        }, 500);
    };

    window.enviarParaContatos = async function() {
        const mensagem = `
🌸 *Delícias da Tia Rose* - Nesta Semana!

Veja os produtos desta semana que Rose está oferecendo! 😋

📱 *Link do App:* https://ricardoinvestoption-lang.github.io/delicias-tia-rose/

Vendedora: Rose
📞 WhatsApp: (16) 99183-9509
✨ Doces feitos com amor!
        `.trim();

        window.open(`https://wa.me/?text=${encodeURIComponent(mensagem)}`, '_blank');

        setTimeout(() => {
            const modal1 = document.getElementById('modal-print-semana');
            const modal2 = document.getElementById('modal-escolher-whatsapp');
            if (modal1) modal1.style.display = 'none';
            if (modal2) modal2.style.display = 'none';
        }, 500);
    };

    const btnPrintSemana = document.getElementById('btnPrintSemana');
    if (btnPrintSemana) btnPrintSemana.addEventListener('click', window.abrirPrintSemana);

    const btnSalvarImagem = document.getElementById('btn-salvar-imagem');
    if (btnSalvarImagem) btnSalvarImagem.addEventListener('click', window.salvarImagemPrint);

    const btnCompartilharContatos = document.getElementById('btn-compartilhar-contatos');
    if (btnCompartilharContatos) btnCompartilharContatos.addEventListener('click', window.compartilharImagemContatos);

    const btnEnviarWhatsApp = document.getElementById('btn-enviar-whatsapp');
    if (btnEnviarWhatsApp) btnEnviarWhatsApp.addEventListener('click', window.enviarPrintWhatsApp);

    const fecharPrintSemana = document.getElementById('fechar-print-semana');
    if (fecharPrintSemana) {
        fecharPrintSemana.addEventListener('click', () => {
            const modal = document.getElementById('modal-print-semana');
            if (modal) modal.style.display = 'none';
        });
    }

    const modalPrint = document.getElementById('modal-print-semana');
    if (modalPrint) {
        modalPrint.addEventListener('click', (e) => {
            if (e.target === modalPrint) modalPrint.style.display = 'none';
        });
    }

    const btnWhatsAppRose = document.getElementById('btn-whatsapp-rose');
    if (btnWhatsAppRose) {
        btnWhatsAppRose.addEventListener('click', window.enviarParaRose);
        btnWhatsAppRose.addEventListener('mouseover', function() {
            this.style.background = '#f0f0f0';
            this.style.borderColor = '#25d366';
        });
        btnWhatsAppRose.addEventListener('mouseout', function() {
            this.style.background = 'white';
        });
    }

    const btnWhatsAppContatos = document.getElementById('btn-whatsapp-contatos');
    if (btnWhatsAppContatos) {
        btnWhatsAppContatos.addEventListener('click', window.enviarParaContatos);
        btnWhatsAppContatos.addEventListener('mouseover', function() {
            this.style.background = '#f0f0f0';
            this.style.borderColor = '#2196F3';
        });
        btnWhatsAppContatos.addEventListener('mouseout', function() {
            this.style.background = 'white';
        });
    }

    const btnCancelarWhatsApp = document.getElementById('btn-cancelar-whatsapp');
    if (btnCancelarWhatsApp) {
        btnCancelarWhatsApp.addEventListener('click', () => {
            const modal = document.getElementById('modal-escolher-whatsapp');
            if (modal) modal.style.display = 'none';
        });
    }

    const modalEscolher = document.getElementById('modal-escolher-whatsapp');
    if (modalEscolher) {
        modalEscolher.addEventListener('click', (e) => {
            if (e.target === modalEscolher) modalEscolher.style.display = 'none';
        });
    }
});
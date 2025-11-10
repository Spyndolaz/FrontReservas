// Script relacionado ao módulo de reservas
// Script relacionado ao módulo de pessoas

// Array principal armazenado no navegador
if (localStorage.getItem('listaPessoas') == null) {
    listaPessoas = [];
    localStorage.setItem('listaPessoas', JSON.stringify(listaPessoas));
} else {
    listaPessoas = JSON.parse(localStorage.getItem('listaPessoas'));
}

// Aguarda o carregamento do HTML para ser executado
document.addEventListener('DOMContentLoaded', function () {

    // Chamadas
    listar();

    // Salva cadastro e edição
    document.querySelector('#bt-salvar').addEventListener('click', function () {
        // Pega os dados dos campos do formulário
        let id = document.querySelector('#campo-id').value;
        let idcliente = document.querySelector('#campo-idClienteResponsavel').value;
        let idacomodacao = document.querySelector('#campo-idacomodacao').value;
        let dataInicio = document.querySelector('#campo-data-inicio').value;
        let dataFim = document.querySelector('#campo-data-fim').value;
        let qtdhospedes = document.querySelector('#campo-qtdhospedes').value;

        // Validações de campos
        if (idcliente == "") {
            alert("Cliente é um campo obrigatório!");
            return;
        }else if (idacomodacao == "") {
            alert("Acomodação é um campo obrigatório!");
            return;
        } else if (dataInicio == "") {
            alert("Data inicial é um campo obrigatório!");
            return;
        } else if (dataFim == "") {
            alert("Data final é um campo obrigatório!");
            return;
        }

        // Cria objeto
        let pessoa = {
            id: (id != "") ? id : getMaiorIdLista() + 1,
            idcliente: idcliente,
            idacomodacao: idacomodacao,
            dataInicio: formatarDataParaBR(dataInicio),
            dataFim: formatarDataParaBR(dataFim),
            qtdhospedes: qtdhospedes,
            ValorTotal: calcularValortotal(dataInicio,dataFim)
        };

        // Altera ou insere uma posição no array principal
        if (id != "") {
            let indice = getIndiceListaPorId(id)
            listaPessoas[indice] = pessoa;
        } else {
            listaPessoas.push(pessoa);
        }

        // Armazena a lista atualizada no navegador
        localStorage.setItem('listaPessoas', JSON.stringify(listaPessoas));

        // Reseta o formulário e recarrega a tabela de listagem
        this.blur();
        resetarForm()

        // Recarrega listagem
        carregar("Salvo com sucesso!");
        listar();
    });

    // Cancelamento de edição
    document.querySelector('#bt-cancelar').addEventListener('click', function () {
        resetarForm();
    });

});

// Funções
function calcularValortotal(dataInicio, dataFim){
    const inicio = new Date(dataInicio);
    const fim = new Date (dataFim);

// diferença em milissegundos
const diffMs = fim - inicio;

// converter para dias
const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
const total = diffDias* 120;
formatarMoedaBR(total)
return   formatarMoedaBR(total)
}

// Formatar para BR
function formatarMoedaBR(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function listar() {
    document.querySelector('table tbody').innerHTML = "";
    document.querySelector('#total-registros').textContent = listaPessoas.length;
    listaPessoas.forEach(function (objeto) {
        // Cria string html com os dados da lista
        let htmlAcoes = "";
        htmlAcoes += '<button class="bt-tabela bt-editar" title="Editar"><i class="ph ph-pencil"></i></button>';
        htmlAcoes += '<button class="bt-tabela bt-excluir" title="Excluir"><i class="ph ph-trash"></i></button>';

        let htmlColunas = "";
        htmlColunas += "<td>" + objeto.id + "</td>";
        htmlColunas += "<td>" + objeto.idcliente + "</td>";        
        htmlColunas += "<td>" + objeto.idacomodacao + "</td>";
        htmlColunas += "<td>" + objeto.dataInicio + "</td>";
        htmlColunas += "<td>" + objeto.dataFim + "</td>";
        htmlColunas += "<td>" + objeto.qtdhospedes + "</td>";
        htmlColunas += "<td>" + objeto.ValorTotal + "</td>";
        htmlColunas += "<td>" + htmlAcoes + "</td>";


        // Adiciona a linha ao corpo da tabela
        let htmlLinha = '<tr id="linha-' + objeto.id + '">' + htmlColunas + '</tr>';
        document.querySelector('table tbody').innerHTML += htmlLinha;
    });

    eventosListagem();
    carregar();
}

function eventosListagem() {
    // Ação de editar objeto
    document.querySelectorAll('.bt-editar').forEach(function (botao) {
        botao.addEventListener('click', function () {
            // Pega os dados do objeto que será alterado
            let linha = botao.parentNode.parentNode;
            let colunas = linha.getElementsByTagName('td');
            let id = colunas[0].textContent;
            let idcliente = colunas[1].textContent;
            let idacomodacao = colunas[2].textContent;
            let dataInicio = colunas[3].textContent;
            let dataFim = colunas[4].textContent;
            let qtdhospedes = colunas[5].textContent;


            // Popula os campos do formulário
            document.querySelector('#campo-id').value = id;
            document.querySelector('#campo-idClienteResponsavel').value = idcliente;
            document.querySelector('#campo-idacomodacao').value = idacomodacao;
            document.querySelector('#campo-data-inicio').value = formatarDataParaISO(dataInicio);
            document.querySelector('#campo-data-fim').value = formatarDataParaISO(dataFim);
            document.querySelector('#campo-qtdhospedes').value = qtdhospedes;
            ValorTotal = new value(calcularValortotal(dataInicio,dataFim))

            // Exibe botão de cancelar edição
            document.querySelector('#bt-cancelar').style.display = 'flex';
        });
    });

    // Ação de excluir objeto
    document.querySelectorAll('.bt-excluir').forEach(function (botao) {
        botao.addEventListener('click', function () {
            if (confirm("Deseja realmente excluir?")) {
                // Remove objeto da lista
                let linha = botao.parentNode.parentNode;
                let id = linha.id.replace('linha-', '');
                let indice = getIndiceListaPorId(id);
                listaPessoas.splice(indice, 1);

                // Armazena a lista atualizada no navegador
                localStorage.setItem('listaPessoas', JSON.stringify(listaPessoas));

                // Recarrega a listagem
                listar();
            }
        });
    });
}

function getIndiceListaPorId(id) {
    indiceProcurado = null;
    listaPessoas.forEach(function (objeto, indice) {
        if (id == objeto.id) {
            indiceProcurado = indice;
        }
    });
    return indiceProcurado;
}

function getMaiorIdLista() {
    if (listaPessoas.length > 0) {
        return parseInt(listaPessoas[listaPessoas.length - 1].id);
    } else {
        return 0;
    }
}

function resetarForm() {
    document.querySelector('#bt-cancelar').style.display = 'none';
    document.querySelector('#campo-id').value = "";
    document.querySelector('#campo-idClienteResponsavel').value = "";
    document.querySelector('#campo-idacomodacao').value = "";
    document.querySelector('#campo-data-inicio').value = "";
    document.querySelector('#campo-data-fim').value = "";
    document.querySelector('#campo-qtdhospedes').value = "";
}
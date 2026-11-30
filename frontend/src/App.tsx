import { useState } from 'react'

interface Plano {
  id: string
  nome: string
  preco: number
  descricao: string
}

const PLANOS: Plano[] = [
  { id: 'basico', nome: 'Starter', preco: 29.90, descricao: 'Acesso mensal ao catálogo padrão' },
  { id: 'pro', nome: 'Pro Full HD', preco: 49.90, descricao: '4 telas simultâneas + downloads' },
  { id: 'anual', nome: 'VIP Anual', preco: 299.00, descricao: '12 meses com desconto exclusivo' }
]

const API_BASE_URL = 'http://localhost:8000'

function App() {
  const [planoSelecionado, setPlanoSelecionado] = useState<Plano>(PLANOS[0])
  const [pixGerado, setPixGerado] = useState<string | null>(null)
  const [qrCodeImagem, setQrCodeImagem] = useState<string>('')
  const [transacaoId, setTransacaoId] = useState<string | null>(null)
  const [statusPagamento, setStatusPagamento] = useState<'PENDENTE' | 'PAGO'>('PENDENTE')
  const [carregando, setCarregando] = useState(false)
  const [copiado, setCopiado] = useState(false)

  async function handleGerarPix() {
    setCarregando(true)
    try {
      const resposta = await fetch(API_BASE_URL + '/api/gerar-pix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projeto_origem: 'streamflux',
          plano_id: planoSelecionado.id,
          valor: planoSelecionado.preco
        })
      })

      const dados = await resposta.json()
      setPixGerado(dados.codigo_pix)
      setQrCodeImagem(dados.qr_code_imagem)
      setTransacaoId(dados.transacao_id)
      setStatusPagamento('PENDENTE')
      setCopiado(false)
    } catch (erro) {
      alert('Erro ao conectar com o servidor Python. Verifique se o uvicorn está rodando na porta 8000!')
      console.error(erro)
    } finally {
      setCarregando(false)
    }
  }

  async function handleSimularPagamento() {
    if (!transacaoId) return
    try {
      const resposta = await fetch(API_BASE_URL + '/api/simular-pagamento/' + transacaoId, {
        method: 'POST'
      })
      const dados = await resposta.json()
      if (dados.status === 'PAGO') {
        setStatusPagamento('PAGO')
      }
    } catch (erro) {
      console.error('Erro ao simular pagamento:', erro)
    }
  }

  function handleCopiarCodigo() {
    if (!pixGerado) return
    navigator.clipboard.writeText(pixGerado)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 3000)
  }

  function handleVoltar() {
    setPixGerado(null)
    setQrCodeImagem('')
    setTransacaoId(null)
    setStatusPagamento('PENDENTE')
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-lg w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl flex flex-col gap-6">
        
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
            Gateway PIX • StreamFlux
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight mt-3">
            Checkout PIX
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Escolha seu plano abaixo para liberar o acesso imediato.
          </p>
        </div>

        {!pixGerado ? (
          <>
            <div className="flex flex-col gap-3">
              {PLANOS.map((plano) => {
                const ativo = planoSelecionado.id === plano.id
                return (
                  <div
                    key={plano.id}
                    onClick={() => setPlanoSelecionado(plano)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      ativo 
                        ? 'bg-emerald-500/10 border-emerald-500 shadow-lg shadow-emerald-500/5' 
                        : 'bg-zinc-950/50 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div>
                      <h3 className="font-bold text-lg">{plano.nome}</h3>
                      <p className="text-zinc-400 text-xs">{plano.descricao}</p>
                    </div>
                    <span className="font-black text-xl text-emerald-400">
                      R$ {plano.preco.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                )
              })}
            </div>

            <button
              onClick={handleGerarPix}
              disabled={carregando}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3.5 px-6 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-600/20"
            >
              {carregando 
                ? 'Gerando cobrança no Python...' 
                : `Gerar PIX de R$ ${planoSelecionado.preco.toFixed(2).replace('.', ',')}`
              }
            </button>
          </>
        ) : statusPagamento === 'PAGO' ? (
          <div className="flex flex-col items-center gap-4 bg-emerald-950/30 p-6 rounded-xl border border-emerald-500/40 text-center">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-3xl">
              ✓
            </div>
            <h2 className="text-2xl font-black text-emerald-400">Pagamento Aprovado!</h2>
            <p className="text-sm text-zinc-300">
              O servidor Python confirmou o recebimento de <strong>R$ {planoSelecionado.preco.toFixed(2).replace('.', ',')}</strong> para o projeto <strong>StreamFlux</strong>.
            </p>
            <button
              onClick={handleVoltar}
              className="mt-2 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold py-2.5 px-6 rounded-xl text-sm cursor-pointer"
            >
              Fazer nova simulação
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 bg-zinc-950 p-6 rounded-xl border border-zinc-800">
            <p className="text-sm text-zinc-300 text-center">
              Escaneie o QR Code ou copie o código para pagar <strong className="text-emerald-400">R$ {planoSelecionado.preco.toFixed(2).replace('.', ',')}</strong>:
            </p>

            <div className="bg-white p-3 rounded-xl">
              <img src={qrCodeImagem} alt="QR Code PIX" className="w-44 h-44" />
            </div>

            <div className="w-full flex flex-col gap-2 mt-2">
              <input 
                type="text" 
                readOnly 
                value={pixGerado} 
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-zinc-400 outline-none"
              />
              <button
                onClick={handleCopiarCodigo}
                className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-all cursor-pointer"
              >
                {copiado ? 'Código Copiado!' : 'Copiar Código PIX'}
              </button>
            </div>

            <button
              onClick={handleSimularPagamento}
              className="w-full bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 font-bold py-2.5 px-4 rounded-lg text-xs transition-all cursor-pointer mt-2"
            >
               Simular Pagamento no Banco (Teste)
            </button>

            <button
              onClick={handleVoltar}
              className="text-xs text-zinc-500 hover:text-zinc-300 underline mt-1 cursor-pointer"
            >
              ← Escolher outro plano
            </button>
          </div>
        )}

      </div>
    </div>
  )
}

export default App

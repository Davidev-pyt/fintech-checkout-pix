import { useState } from 'react'

// Define o formato exato de cada plano (TypeScript)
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

function App() {
  const [planoSelecionado, setPlanoSelecionado] = useState<Plano>(PLANOS[1])
  const [pixGerado, setPixGerado] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)

  // Simula a geração do código PIX (futuramente virá do Python)
  function handleGerarPix() {
    const codigoSimulado = `00020126580014BR.GOV.BCB.PIX0136fintech-pix-${planoSelecionado.id}-${Date.now()}5204000053039865802BR5915FINTECH_DAVI6009SAO_PAULO62070503***6304`
    setPixGerado(codigoSimulado)
    setCopiado(false)
  }

  // Copia o código PIX para o Ctrl+V do usuário
  function handleCopiarCodigo() {
    if (!pixGerado) return
    navigator.clipboard.writeText(pixGerado)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 3000)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-lg w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl flex flex-col gap-6">
        
        {/* Cabeçalho */}
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
            Ambiente Seguro
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight mt-3">
            Checkout PIX
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Escolha seu plano abaixo para liberar o acesso imediato.
          </p>
        </div>

        {/* Seleção de Planos (Só aparece antes de gerar o PIX) */}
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
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 px-6 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-600/20"
            >
              Gerar PIX de R$ {planoSelecionado.preco.toFixed(2).replace('.', ',')}
            </button>
          </>
        ) : (
          /* Tela de Pagamento PIX Gerado */
          <div className="flex flex-col items-center gap-4 bg-zinc-950 p-6 rounded-xl border border-zinc-800">
            <p className="text-sm text-zinc-300 text-center">
              Escaneie o QR Code ou copie o código abaixo para pagar <strong className="text-emerald-400">R$ {planoSelecionado.preco.toFixed(2).replace('.', ',')}</strong>:
            </p>

            {/* QR Code Visual Gerado via API Pública de Imagem */}
            <div className="bg-white p-3 rounded-xl">
              <img 
                src={`https://qrserver.com{encodeURIComponent(pixGerado)}`} 
                alt="QR Code PIX" 
                className="w-44 h-44"
              />
            </div>

            {/* Caixa Copia e Cola */}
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
                {copiado ? "✅ Código Copiado!" : "📋 Copiar Código PIX"}
              </button>
            </div>

            <button
              onClick={() => setPixGerado(null)}
              className="text-xs text-zinc-500 hover:text-zinc-300 underline mt-2 cursor-pointer"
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

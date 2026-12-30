import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { apiClient } from '@/api/client';
import { urlArquivo } from '@/lib/uploadDireto';
import { ConfigInstalacao, useInstalacaoStore } from '@/stores/instalacaoStore';

const CAMPOS = [
  { tipo: 'logo', rotulo: 'Logo (tema escuro)', ajuda: 'Horizontal. PNG ou WebP com fundo transparente.' },
  { tipo: 'logo_negativo', rotulo: 'Logo (tema claro)', ajuda: 'Versão que aparece bem sobre fundo claro.' },
  { tipo: 'icone', rotulo: 'Ícone', ajuda: 'Quadrado, mínimo 192×192. Gera o favicon e os ícones do app.' },
] as const;

/** Envio das imagens da marca; cada arquivo é publicado assim que é escolhido. */
export const MarcaImagensCard: React.FC<{ onSalvo: (msg: string, erro?: boolean) => void }> = ({ onSalvo }) => {
  const { logos, icones } = useInstalacaoStore((s) => s.config);
  const [enviando, setEnviando] = useState<string | null>(null);
  const atual = { logo: logos.logo, logo_negativo: logos.logo_negativo, icone: icones['icon-192'] };

  const enviar = async (tipo: string, input: HTMLInputElement) => {
    const arquivo = input.files?.[0];
    if (!arquivo) return;
    input.value = ''; // permite escolher o mesmo arquivo de novo
    if (arquivo.size > 4 * 1024 * 1024) return onSalvo('A imagem deve ter no máximo 4 MB.', true);
    setEnviando(tipo);
    try {
      const { data } = await apiClient.put<ConfigInstalacao>(`/instalacao/marca/${tipo}`, arquivo, {
        headers: { 'Content-Type': arquivo.type },
      });
      useInstalacaoStore.setState({ config: data, doServidor: true });
      onSalvo('Imagem salva. O favicon e os ícones do app só mudam no próximo deploy do frontend.');
    } catch (err: any) {
      onSalvo(err.response?.data?.detail || 'Não foi possível enviar a imagem.', true);
    } finally {
      setEnviando(null);
    }
  };

  return (
    <div className="glass space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-md">
      <h2 className="text-sm font-bold text-white">Marca e imagens</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {CAMPOS.map(({ tipo, rotulo, ajuda }) => (
          <label key={tipo} className="block space-y-2 rounded-xl border border-slate-800 p-4">
            <span className="block text-xs font-semibold text-slate-300">{rotulo}</span>
            <span
              className={`flex h-24 items-center justify-center rounded-lg p-3 ${tipo === 'logo_negativo' ? 'bg-[#F3EFE6]' : 'bg-[#0B0F19]'}`}
            >
              {enviando === tipo ? (
                <Loader2 className="h-5 w-5 animate-spin text-nexus-yellow" />
              ) : atual[tipo] ? (
                <img src={urlArquivo(atual[tipo]!)} alt={`${rotulo} atual`} className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-xs text-slate-500">Nenhuma imagem</span>
              )}
            </span>
            <span className="block text-[11px] text-slate-500">{ajuda}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={enviando !== null}
              onChange={(e) => enviar(tipo, e.target)}
              className="w-full text-xs text-slate-400"
            />
          </label>
        ))}
      </div>
    </div>
  );
};

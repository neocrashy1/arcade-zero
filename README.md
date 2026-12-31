# Arcade Zero

Uma central responsiva de minijogos criada para testar uma IDE e um agente com Ollama. Os três protótipos são jogáveis: Neon Drift, Pixel Break e Orbit Runner.

## Executar localmente

Abra `index.html` no navegador ou inicie um servidor local, limitado ao seu computador:

```powershell
cd "C:\Users\Gabi\Downloads\ollama-game"
python -m http.server 8080 --bind 127.0.0.1
```

Acesse `http://localhost:8080/`.

## Publicar no GitHub Pages

Este projeto já está publicado em [neocrashy1/arcade-zero](https://github.com/neocrashy1/arcade-zero). O workflow em `.github/workflows/deploy-pages.yml` publica os arquivos estáticos automaticamente após cada push para `main`.

Para publicar alterações deste clone, use o PowerShell na pasta do projeto:

```powershell
git add .
git commit -m "Atualizar jogos do Arcade Zero"
git push origin main
```

Novos pushes para `main` atualizam o site automaticamente. O conteúdo do repositório e do site é público; não envie dados pessoais ou segredos.

## Jogos e controles

### Neon Drift

Desvie dos drones e sobreviva o máximo possível. Mova a nave com `W`, `A`, `S`, `D` ou as setas. No celular, use o direcional na tela.

### Pixel Break

Rebata a bola com a plataforma e destrua os blocos para vencer. Mova a plataforma com `A`/`D`, as setas ou os controles na tela; também é possível acompanhar o movimento com o mouse ou toque no tabuleiro.

### Orbit Runner

Sua nave percorre uma órbita automaticamente. Troque entre a faixa interna e a externa com `W`/`S`, as setas ou os botões na tela para evitar os obstáculos e coletar bônus.

Nos três jogos, pause com `Esc` ou pelo botão na tela. Os recordes ficam salvos no navegador.

# Arcade Zero

Uma central responsiva de minijogos criada para testar uma IDE e um agente com Ollama. O Protótipo 001, Neon Drift, é jogável; os próximos jogos aparecem como novidades futuras.

## Executar localmente

Abra `index.html` no navegador ou inicie um servidor local, limitado ao seu computador:

```powershell
cd "C:\Users\Gabi\Downloads\ollama-game"
python -m http.server 8080 --bind 127.0.0.1
```

Acesse `http://localhost:8080/`.

## Publicar no GitHub Pages

O workflow em `.github/workflows/deploy-pages.yml` publica os arquivos estáticos automaticamente quando há um push para a branch `main`.

1. Crie um repositório no GitHub. Para publicar gratuitamente, deixe-o público.
2. No PowerShell, na pasta deste projeto, inicialize o Git e envie os arquivos:

   ```powershell
   git init -b main
   git add .
   git commit -m "Preparar Arcade Zero"
   git remote add origin https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git
   git push -u origin main
   ```

   Substitua `SEU_USUARIO` e `NOME_DO_REPOSITORIO` pelos valores do seu repositório.
3. No GitHub, abra **Settings → Pages** e selecione **GitHub Actions** como fonte de publicação.
4. Acompanhe a execução em **Actions**. Quando terminar, o endereço do site aparecerá na seção **Pages** e no ambiente do workflow.

Novos pushes para `main` atualizam o site automaticamente. O conteúdo do repositório e do site será público; não envie dados pessoais ou segredos.

## Neon Drift

- Mova a nave com `W`, `A`, `S`, `D` ou as setas.
- Pause ou continue com `Esc` ou pelo botão na tela.
- No celular, use os controles direcionais na tela.
- O recorde fica salvo no navegador.

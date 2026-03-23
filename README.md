# Baralho Real

Um experimento com animações de cartas de baralho usando [GSAP 3](https://gsap.com/). São 52 cartas geradas dinamicamente, com embaralhamento, distribuição e flip 3D — tudo no browser, sem nenhuma dependência além do próprio GSAP.

## O que dá pra fazer

- **Embaralhar** — clica no botão e o baralho faz uma animação de corte antes de misturar tudo
- **Distribuir** — 5 cartas saem do topo e vão pra mão do jogador
- **Passar o mouse** em cima de uma carta da mão — ela sobe um pouco com sombra
- **Clicar** numa carta da mão — ela vira mostrando o valor (flip 3D)
- **Recolher e Embaralhar** — as cartas voltam pro baralho e embaralham de novo

## Estrutura de arquivos

```
baralho/
├── index.html        # só o HTML, sem CSS ou JS embutido
├── css/
│   └── style.css     # estilos das cartas, mesa e animações CSS
├── js/
│   └── main.js       # toda a lógica: criação do baralho, estados e animações
├── LICENSE
└── README.md
```

## Tecnologias usadas

- **HTML5** + **CSS3** — estrutura e visual das cartas (flip 3D com `preserve-3d` / `backface-visibility`)
- **JavaScript ES6+** — geração das 52 cartas e controle de estado da aplicação
- **[GSAP 3](https://gsap.com/)** — todas as animações (timelines, stagger, easing)

## Rodando localmente

Não precisa instalar nada. Só sobe um servidor estático na pasta do projeto:

```bash
# Python 3
python3 -m http.server 8080

# ou com Node.js
npx serve .
```

Depois é só abrir `http://localhost:8080` no browser.

> Abrir o `index.html` direto pelo `file://` também funciona normalmente.

## Licença

Veja o arquivo [LICENSE](LICENSE).


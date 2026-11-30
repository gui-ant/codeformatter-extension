# Formatador de Código — Firefox

Extensão para o Mozilla Firefox que permite formatar JSON e indentar excertos de código Java diretamente numa página web, sem recorrer a editores externos ou serviços online.

Útil para consultar respostas de APIs, logs e excertos de código apresentados sem indentação adequada.

![Firefox](https://img.shields.io/badge/Firefox-WebExtension-FF7139?logo=firefoxbrowser&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-V3-blue)
![Version](https://img.shields.io/badge/version-1.1.2-blue)

## Funcionalidades

- Seleção visual de elementos da página, com destaque ao passar o rato.
- Deteção automática de JSON válido e indentação com dois espaços.
- Preservação da ordem das chaves, chaves duplicadas, literais numéricos e escapes das strings JSON.
- Indentação de excertos Java com quatro espaços, tendo em consideração chavetas, comentários, strings e text blocks.
- Formatação diretamente na página ou numa janela modal, quando existe texto previamente selecionado.
- Cancelamento da seleção através da tecla `Esc` ou de um novo clique no ícone da extensão.
- Processamento inteiramente local, sem dependências externas em tempo de execução.

## Instalação

### Instalação temporária para desenvolvimento

1. Clonar ou descarregar este repositório.
2. Abrir o Firefox e navegar para `about:debugging#/runtime/this-firefox`.
3. Selecionar **Carregar extra temporário** (*Load Temporary Add-on*).
4. Selecionar o ficheiro `manifest.json` na raiz do projeto.
5. Aceder a uma página web e clicar no ícone da extensão.

A instalação temporária é removida quando o Firefox é reiniciado.

### Instalação permanente

Nas versões normais do Firefox, a extensão deve ser assinada pela Mozilla. Para distribuição pública ou privada, submeter o pacote no [Portal do Programador de Extras da Mozilla](https://addons.mozilla.org/developers/).

Após a assinatura, instalar o ficheiro `.xpi` disponibilizado pela Mozilla ou instalar a extensão a partir da respetiva página no Firefox Add-ons, caso seja publicada.

## Como utilizar

### Formatar um elemento da página

1. Abrir uma página que contenha JSON ou código Java.
2. Clicar no ícone da extensão na barra de ferramentas do Firefox.
3. Passar o rato sobre o elemento pretendido. Uma moldura azul indica o elemento selecionável.
4. Clicar no elemento para o substituir pelo código indentado.

Para repor o conteúdo original, recarregar a página. Para cancelar antes de selecionar, pressionar `Esc` ou clicar novamente no ícone da extensão.

### Formatar apenas um excerto de texto

1. Selecionar o texto pretendido com o rato.
2. Clicar no ícone da extensão.
3. Clicar num elemento da página.
4. Consultar o resultado numa janela modal, sem substituir o elemento original.

## Exemplos

### JSON

Antes:

```json
{"id":1,"name":"Example","active":true,"items":[1,2,3]}
```

Depois:

```json
{
  "id": 1,
  "name": "Example",
  "active": true,
  "items": [
    1,
    2,
    3
  ]
}
```

### Java

Antes:

```java
public class Example {
public void execute() {
if (true) {
System.out.println("Hello");
}
}
}
```

Depois:

```java
public class Example {
    public void execute() {
        if (true) {
            System.out.println("Hello");
        }
    }
}
```

## Estrutura do projeto

```text
.
├── manifest.json    # Configuração e permissões da extensão (Manifest V3)
├── background.js    # Ativação da extensão e injeção do seletor
├── picker.js        # Seleção de elementos e lógica de formatação
├── icon.svg         # Ícone da extensão
└── README.md        # Documentação do projeto
```

## Tecnologias

- JavaScript (Vanilla JS)
- Firefox WebExtensions API
- Manifest V3
- HTML e CSS
- SVG

Não é necessário instalar dependências nem executar um processo de build.

## Permissões e privacidade

| Permissão | Finalidade |
| --- | --- |
| `activeTab` | Acesso temporário ao separador ativo quando o utilizador ativa a extensão. |
| `scripting` | Injeção do script de seleção e formatação na página. |

A extensão não recolhe nem transmite dados, não utiliza serviços externos e não guarda o código processado. A formatação ocorre localmente no navegador.

## Limitações

- A formatação Java é baseada em regras de indentação, não num parser completo. Não reorganiza instruções escritas na mesma linha nem valida a sintaxe Java.
- Texto que não seja JSON válido e contenha chavetas ou ponto e vírgula pode ser interpretado como Java.
- A substituição de um elemento pode remover os seus componentes internos e respetivos eventos. Para evitar alterações à página, utilizar a seleção de texto com apresentação numa janela modal.
- A extensão não funciona em páginas onde o Firefox restringe a injeção de scripts, como determinadas páginas internas do navegador.

## Empacotamento e distribuição

Na raiz do projeto, executar:

```bash
zip formatador-firefox.zip manifest.json background.js picker.js icon.svg
```

Em alternativa, no PowerShell:

```powershell
Compress-Archive -Path manifest.json,background.js,picker.js,icon.svg -DestinationPath formatador-firefox.zip -Force
```

Submeter o ZIP no portal da Mozilla. O ficheiro `manifest.json` deve estar na raiz do pacote.

Ao preparar uma nova versão, atualizar o campo `version` no `manifest.json` e manter o identificador `browser_specific_settings.gecko.id` para garantir a continuidade das atualizações.

## Contribuições

Sugestões, correções de erros e propostas de novas funcionalidades podem ser apresentadas através de issues ou pull requests.

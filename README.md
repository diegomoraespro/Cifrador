# 🔐 Cifrador de Imagens (.BMP)

Este projeto foi desenvolvido como **estudo prático na disciplina de Segurança da Informação**, com o objetivo de implementar um sistema simples de **criptografia e descriptografia de imagens** utilizando Python.

---

## 🧠 Objetivo

O intuito é permitir **criptografar e descriptografar uma imagem qualquer** no formato `.bmp`, utilizando uma **imagem-chave (key)** gerada aleatoriamente.

---

## ⚙️ Funcionamento

- A criptografia é feita **pixel a pixel**, aplicando operações lógicas (como XOR) entre a imagem original e a chave.
- Para garantir a compatibilidade, **a imagem original e a chave devem ter exatamente o mesmo tamanho (largura x altura)**.
- O resultado é uma nova imagem criptografada que pode ser revertida usando o mesmo processo e a mesma chave.

---


## 🧩 Observações Importantes

- As **imagens devem estar no formato `.bmp`**.  
- A **imagem-chave (`chave.bmp`)** precisa ter **a mesma quantidade de pixels** que a imagem a ser criptografada.
- `GerarChave.py` gera uma chave de **300x300** pixels por padrão. Ajuste essa dimensão no script para que corresponda à imagem original.

---

## 🚀 Como Executar

Execute os comandos na pasta `criptografia-imagem/python`. Coloque a imagem BMP original nessa pasta com o nome `teste.bmp`.

```powershell
cd .\criptografia-imagem\python
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install Pillow
python GerarChave.py
python Criptografia.py
python Descriptografar.py
```






   


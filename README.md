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
- No código `GerarImg.py`, a chave é gerada por padrão com tamanho **300x300**, mas esse valor pode ser alterado diretamente no código.

---

## 🚀 Como Executar

1. Crie e ative um ambiente virtual:
```bash
   python3 -m venv venv
```
2. Ative o ambiente
```bash
source venv/bin/activate
```
3. Instale as dependências:
```bash
   pip install Pillow
```
4. Gere a chave:
```bash
   python3 GerarImg.py
```
5. Criptografe a imagem (a imagem deve estar salva com o nome "teste" e no formato ".bmp")
```bash
   python3 Criptografar.py
```
7. Descriptografe a imagem:
```bash
   python3 Descriptografar.py
```






   


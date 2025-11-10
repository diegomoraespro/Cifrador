from PIL import Image
import random

# tamanho da chave (ex: 300x300 pixels)
largura, altura = 300, 300

# cria uma nova imagem RGB
img = Image.new("RGB", (largura, altura))

# preenche com cores aleatórias
pixels = [
    (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))
    for _ in range(largura * altura)
]

img.putdata(pixels)

# salva como BMP
img.save("chave.bmp")

print("Chave gerada: chave.bmp")

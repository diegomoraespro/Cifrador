from PIL import Image
import operator

key = Image.open('chave.bmp')
img_criptografada = Image.open('img-criptografada.bmp')
print(key.format, key.size, key.mode)
print(img_criptografada.format, img_criptografada.size, img_criptografada.mode)

width, height = key.size # tamanho das imagens (largura altura)

key_pixels = key.load()
img_criptografada_pixels = img_criptografada.load()

for x in range(width):
  for y in range(height):
    img_criptografada_pixels[x , y] = tuple(map(operator.xor, img_criptografada_pixels[x, y], key_pixels[x, y] ))

img_criptografada.save('img-descriptografada.bmp')    
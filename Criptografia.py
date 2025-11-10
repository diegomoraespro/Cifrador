from PIL import Image
import operator

key = Image.open('chave.bmp')
img_origin = Image.open('teste.bmp')
print(key.format, key.size, key.mode)
print(img_origin.format, img_origin.size, img_origin.mode)

width, height = key.size # tamanho das imagens (largura xaltura)

key_pixels = key.load()
img_origin_pixels = img_origin.load()

#t1 = key_pixels[5, 10]
#t2 = img_origin_pixels[5, 10]

for x in range(width):
  for y in range(height):
    img_origin_pixels[x , y] = tuple(map(operator.xor, img_origin_pixels[x, y], key_pixels[x, y] ))

img_origin.save('img-criptografada.bmp')    
import mammoth from 'mammoth';

export async function parseDocx(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.convertToHtml({ arrayBuffer });
    const html = result.value;
    console.log('HTML после парсинга:', html);

    const products = []; // Изменено на массив
    let currentProduct = null;

    const imgRegex = /<img[^>]+src="data:image\/[a-z]+;base64,([^"]+)"/gi;
    const images = [];
    let imgMatch;
    while ((imgMatch = imgRegex.exec(html)) !== null) {
      images.push(`data:image/${imgMatch[1].includes(';base64,') ? imgMatch[1].split(';base64,')[0] : 'png'};base64,${imgMatch[1]}`);
    }
    console.log('Извлеченные изображения:', images);

    const text = html.replace(/<p>\s*<\/p>/g, '').replace(/<\/?p>/g, '\n');
    console.log('Текст после обработки:', text);

    const keys = [
      'Товар',
      'Картинки',
      'Баркод',
      'Название',
      'Артикул',
      'Цвет',
      'Страна-изготовитель',
      'Бренд',
      'Наименование-изготовителя',
      'Адрес',
      'Материал',
      'Размер изделия',
      'Поставщик',
      'Знак сертификации'
    ];
    const regex = new RegExp(`(${keys.join('|')}):\\s*([^:]+?(?=(?:${keys.join('|')}):|$))`, 'g');

    let lines = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      const key = match[1].trim();
      let value = match[2].trim();
      if (value === 'Место для ввода текста') value = '';
      lines.push(key, value);
    }
    console.log('Разделенные строки:', lines);

    for (let i = 0; i < lines.length; i += 2) {
      const key = lines[i];
      const value = lines[i + 1] || '';

      console.log('Обрабатываем: ', { key, value });

      if (key === 'Товар') {
        if (currentProduct) {
          products.push(currentProduct); // Сохраняем в массив
        }
        currentProduct = {
          images: [],
          name: '',
          barcode: '',
          article: '',
          color: '',
          country: '',
          brand: '',
          nameManifacturer: '',
          adress: '',
          material: '',
          size: '',
          supplier: '',
          sertification: false
        };
      } else if (currentProduct) {
        console.log('Текущий продукт:', currentProduct);
        if (key === 'Название') currentProduct.name = value;
        else if (key === 'Баркод') currentProduct.barcode = value;
        else if (key === 'Артикул') currentProduct.article = value;
        else if (key === 'Цвет') currentProduct.color = value;
        else if (key === 'Страна-изготовитель') currentProduct.country = value;
        else if (key === 'Бренд') currentProduct.brand = value;
        else if (key === 'Наименование-изготовителя') currentProduct.nameManifacturer = value;
        else if (key === 'Адрес') currentProduct.adress = value;
        else if (key === 'Материал') currentProduct.material = value;
        else if (key === 'Поставщик') currentProduct.supplier = value;
        else if (key === 'Размер изделия') currentProduct.size = value;
        else if (key === 'Знак сертификации') {
          currentProduct.sertification = value.includes('checked="checked"');
        }
      }
    }

    if (currentProduct) {
      products.push(currentProduct); // Сохраняем последний продукт
    }

    if (images.length) {
      products.forEach(product => {
        if (images.length) {
          product.images.push(images.shift());
          console.log('Добавлено изображение для:', product.name, product.images[0].substring(0, 50) + '...');
        }
      });
    } else {
      console.warn('Нет изображений для добавления');
    }

    const validProducts = products.filter(p => {
      const isValid = p.barcode && p.name && p.name !== 'Место для ввода текста';
      if (!isValid) {
        console.log(`Продукт "${p.name}" отклонен: отсутствует barcode или name`, p);
      }
      return isValid;
    });

    console.log('Валидные продукты:', validProducts);
    if (validProducts.length === 0) {
      console.error('Нет валидных продуктов в документе');
    }

    return validProducts;
  } catch (error) {
    console.error('Ошибка парсинга DOCX:', error);
    return [];
  }
}
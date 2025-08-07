import JsBarcode from 'jsbarcode';

export function generateBarcode(barcode, canvas) {
  // Увеличиваем разрешение канваса
  canvas.width = 300;  // Удваиваем ширину для лучшего качества
  canvas.height = 60;  // Удваиваем высоту
  JsBarcode(canvas, barcode, {
    format: 'CODE128',
    displayValue: true,
    fontSize: 12,       // Увеличиваем размер текста для четкости
    textMargin: 2,      // Увеличиваем отступ текста
    height: 40,         // Высота баркода
    width: 2,           // Ширина полосок
    margin: 0,          // Без внешнего отступа
    textAlign: 'center' // Центрируем текст
  });
  return canvas.toDataURL('image/png');
}
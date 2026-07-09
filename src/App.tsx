import { useEffect, useState } from 'react';
import * as mobilenet from '@tensorflow-models/mobilenet';
import '@tensorflow/tfjs';

function App() {
  const [log, setLog] = useState<string[]>(['booting spike...']);

  useEffect(() => {
    (async () => {
      const append = (s: string) => setLog((l) => [...l, s]);
      append('loading mobilenet...');
      const model = await mobilenet.load({ version: 2, alpha: 1.0 });
      append('model loaded');

      for (const src of ['/spike/hotdog.jpg', '/spike/dog.jpg']) {
        const img = new Image();
        img.src = src;
        await img.decode();
        const preds = await model.classify(img, 5);
        append(`${src} -> ${JSON.stringify(preds)}`);
      }
    })();
  }, []);

  return (
    <pre style={{ whiteSpace: 'pre-wrap', padding: 16, fontSize: 12 }}>
      {log.join('\n\n')}
    </pre>
  );
}

export default App;

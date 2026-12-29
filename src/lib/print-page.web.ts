/** Prints from a hidden frame, because expo-print would print the app itself on the web. */
export async function printPage(html: string) {
  const frame = document.createElement('iframe');
  frame.style.display = 'none';
  frame.srcdoc = html;
  frame.onload = () => {
    if (!frame.contentWindow) return;
    frame.contentWindow.onafterprint = () => frame.remove();
    frame.contentWindow.print();
  };
  document.body.append(frame);
}

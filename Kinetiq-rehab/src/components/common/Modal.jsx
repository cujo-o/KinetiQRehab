export default function Modal({ children }) {
  return children ? <div role="dialog">{children}</div> : null;
}

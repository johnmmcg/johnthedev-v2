import "./RingLink.css";

export type RingLinkData = {
  id: string;
  label: string;
  icon: { src: string };
  color: string;
  url: string;
  target?: string;
  title?: string;
};

export default function RingLink({ data }: { data: RingLinkData }) {
  return (
    <a
      id={data.id}
      href={data.url}
      className="ring-link flex items-center justify-center"
      style={{ background: data.color }}
      target={data.target || "_blank"}
    >
      <span className="text-xs text-indigo-100 md:text-base">{data.label}</span>
      <img
        src={data.icon.src}
        alt=""
        title={data.title}
        width="90"
        height="90"
      />
    </a>
  );
}

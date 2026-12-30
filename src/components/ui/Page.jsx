import useTitle from "../../hooks/useTitle";
import BackLink from "./BackLink";

const WIDTHS = { narrow: "max-w-[760px]", medium: "max-w-[960px]", default: "max-w-[1160px]", wide: "max-w-[1360px]", full: "page-full" };

/**
 * The frame of a normal page: width, spacing, heading and entrance. `back` is [label, address]. The width `full` fills the screen.
 * `hero` is a full-width section above the frame; the page heading is then inside the hero.
 */
export default function Page({ title, description, actions, back, hero, width = "default", className = "", children }) {
  useTitle(typeof title === "string" ? title : null);
  const Frame = hero ? "div" : "main";
  const frame = (
    <Frame className={`animate-page mx-auto w-full flex-1 px-4 sm:px-6 lg:px-8 pt-6 md:pt-10 pb-16 ${WIDTHS[width]} ${className}`}>
      {back && <BackLink to={back[1]}>{back[0]}</BackLink>}
      {title && (
        <header className={`mb-6 ${width === "full" ? "" : "md:mb-8"} flex flex-wrap items-end justify-between gap-x-6 gap-y-4`}>
          <div className="min-w-0">
            <h1 className={`text-[26px] ${width === "full" ? "md:text-[29px]" : "md:text-[32px]"} leading-[1.15] break-words`}>{title}</h1>
            {description && <p className={`text-muted text-pretty ${width === "full" ? "mt-1.5 max-w-[100ch]" : "mt-2 max-w-[62ch]"}`}>{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </Frame>
  );
  return hero ? <main className="w-full flex-1">{hero}{frame}</main> : frame;
}

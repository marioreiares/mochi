import { Link } from "react-router-dom";
import { Share } from "lucide-react";
import MochiMark from "./MochiMark";
import { SHAPES, appearanceToStyle, withDefaults } from "../utils/appearance";
import { hasThumb, hostnameOf } from "../utils/links";
import SocialIcon, { LinkThumb } from "./SocialIcon";
import MochiLogo from "./MochiLogo";

// Render de la página pública. Lo usan la preview del editor y /:username, así que ambas coinciden.
const buttonStyle = {
  background: "var(--p-btn-bg)",
  color: "var(--p-btn-fg)",
  border: "var(--p-btn-border)",
  borderRadius: "var(--p-btn-radius)",
  boxShadow: "var(--p-btn-shadow)",
  backdropFilter: "var(--p-btn-blur)",
};

function LinkButton({ link, onLinkClick, variant = "row" }) {
  const common = {
    href: link.url || undefined,
    target: "_blank",
    rel: "noreferrer",
    onClick: () => onLinkClick?.(link.id),
    style: buttonStyle,
  };

  if (variant === "card") {
    return (
      <a {...common} className="flex w-full flex-col overflow-hidden text-center text-[13px] font-semibold transition hover:-translate-y-0.5 @md:text-sm">
        <LinkThumb link={link} className="aspect-square w-full" />
        <span className="px-2 py-2 @md:py-2.5">{link.title}</span>
      </a>
    );
  }

  if (variant === "feature") {
    return (
      <a {...common} className="relative flex w-full flex-col overflow-hidden text-center text-[13px] font-semibold transition hover:-translate-y-0.5 @md:text-sm">
        <LinkThumb link={link} className="aspect-video w-full" />
        <span className="px-3 py-3 @md:py-3.5">{link.title}</span>
      </a>
    );
  }

  return (
    <a {...common} className="flex w-full items-center gap-2.5 p-1.5 text-[13px] font-semibold transition hover:-translate-y-0.5 @md:gap-3 @md:p-2 @md:text-sm">
      {hasThumb(link) ? (
        <LinkThumb link={link} className="h-10 w-10 shrink-0 rounded-[calc(var(--p-btn-radius)/2)] @md:h-11 @md:w-11" />
      ) : (
        <span className="w-2 shrink-0" />
      )}
      <span className="min-w-0 flex-1 truncate text-center">{link.title}</span>
      <span className={hasThumb(link) ? "w-10 shrink-0 @md:w-11" : "w-2 shrink-0"} />
    </a>
  );
}

function Collection({ collection, onLinkClick }) {
  const { layout = "list", links = [] } = collection;
  const render = (link, variant) => <LinkButton key={link.id ?? link.title} link={link} onLinkClick={onLinkClick} variant={variant} />;

  return (
    <section className="space-y-2 @md:space-y-2.5">
      <h2 className="px-1 pt-3 text-center text-[13px] font-bold @md:text-sm" style={{ color: "var(--p-text)" }}>
        {collection.name}
      </h2>

      {layout === "grid" && <div className="grid grid-cols-2 gap-2 @md:gap-2.5">{links.map((l) => render(l, "card"))}</div>}

      {layout === "carousel" && (
        <div className="preview-scroll -mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 @md:mx-0 @md:gap-2.5 @md:px-0 @md:[mask-image:linear-gradient(to_right,transparent,#000_14px,#000_calc(100%-14px),transparent)]">
          {links.map((l) => (
            <div key={l.id ?? l.title} className="w-[44%] shrink-0 snap-start">
              {render(l, "card")}
            </div>
          ))}
        </div>
      )}

      {layout === "showcase" && (
        <div className="space-y-2 @md:space-y-2.5">
          {links[0] && render(links[0], "feature")}
          {links.length > 1 && <div className="grid grid-cols-2 gap-2 @md:gap-2.5">{links.slice(1).map((l) => render(l, "card"))}</div>}
        </div>
      )}

      {layout === "list" && links.map((l) => render(l, "row"))}
    </section>
  );
}

function Header({ profile, appearance, socials }) {
  const { header } = appearance;
  const name = profile?.name || profile?.username || "Nombre";
  const layout = header.layout;
  const big = layout === "hero" || layout === "banner";

  // Foto de perfil, o la inicial sobre el degradado de marca si aún no hay
  const photo = (size) =>
    profile?.avatar ? (
      <img src={profile.avatar} alt={`Foto de ${name}`} className={`object-cover ${size}`} />
    ) : (
      <div className={`flex items-center justify-center bg-brand-gradient font-bold text-ink ${size}`}>{name.charAt(0).toUpperCase()}</div>
    );
  const fade = "linear-gradient(to bottom, #000 55%, transparent)";

  return (
    <header className="text-center">
      {layout === "hero" && (
        <div className="-mx-4 aspect-[5/4] overflow-hidden @md:-mx-5" style={{ maskImage: fade, WebkitMaskImage: fade }}>
          {photo("h-full w-full text-7xl")}
        </div>
      )}
      {layout === "banner" && (
        <>
          <div className="-mx-4 h-32 overflow-hidden @md:-mx-5 @md:h-40">
            {header.bannerImage ? <img src={header.bannerImage} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-brand-gradient" />}
          </div>
          <div className="relative -mt-10 flex justify-center @md:-mt-12">{photo("h-20 w-20 rounded-full text-3xl @md:h-24 @md:w-24 @md:text-4xl")}</div>
        </>
      )}
      {layout === "classic" && <div className="flex justify-center">{photo("h-20 w-20 rounded-full text-3xl @md:h-24 @md:w-24 @md:text-4xl")}</div>}
      {layout === "shape" && (
        <div className="flex justify-center">{photo(`h-24 w-24 text-3xl @md:h-28 @md:w-28 @md:text-4xl ${SHAPES[header.shape]?.css ?? SHAPES.hexagon.css}`)}</div>
      )}

      <h1
        className={`relative font-bold tracking-tight ${big ? "text-3xl @md:text-4xl" : "text-xl @md:text-2xl"} ${layout === "hero" ? "-mt-10 @md:-mt-12" : "mt-3"}`}
        style={{ color: "var(--p-title)" }}
      >
        {name}
      </h1>
      {profile?.bio && (
        <p className="mx-auto mt-1.5 max-w-xs text-[13px] leading-5 opacity-85 @md:text-sm @md:leading-6" style={{ color: "var(--p-text)" }}>
          {profile.bio}
        </p>
      )}

      {socials?.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-center gap-2.5 @md:gap-3">
          {socials.map((social) => (
            <a
              key={`${social.platform}-${social.url}`}
              href={social.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${social.platform}: ${hostnameOf(social.url)}`}
              style={{ color: "var(--p-text)" }}
              className="transition hover:scale-110"
            >
              <SocialIcon platform={social.platform} icon={social.icon} size={20} />
            </a>
          ))}
        </div>
      )}
    </header>
  );
}

export default function ProfileView({ profile, items = [], onLinkClick, emptyText, topInset, bottomInset, onShare, ctaHref }) {
  const appearance = withDefaults(profile?.appearance);
  const style = appearanceToStyle(appearance);
  const cta = "inline-flex rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold @md:px-5 @md:py-3 @md:text-sm text-ink shadow-lg";
  // Hero y banner empiezan en el borde superior de la pantalla; los demás dejan sitio a la barra de estado
  const flush = ["hero", "banner"].includes(appearance.header.layout);
  const edge = topInset ? "56px" : "16px";
  const round = "absolute z-10 flex h-9 w-9 items-center @md:h-10 @md:w-10 justify-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/50";

  return (
    <div
      className="@container relative flex min-h-full w-full grow flex-col px-4 pb-5 pt-6 @md:px-5 @md:pb-6 @md:pt-8"
      style={{ ...style, background: style["--p-bg"], color: "var(--p-text)", paddingTop: flush ? 0 : topInset, paddingBottom: bottomInset }}
    >
      <Link to="/dashboard" aria-label="Ir a mi panel de Mochi" style={{ top: edge }} className={`${round} left-4`}>
        <MochiMark size={22} />
      </Link>
      {onShare && (
        <button type="button" onClick={onShare} aria-label="Compartir este perfil" style={{ top: edge }} className={`${round} right-4`}>
          <Share size={18} aria-hidden="true" />
        </button>
      )}

      <div className={`mx-auto w-full max-w-md flex-1 space-y-4 @md:space-y-5 ${flush ? "" : "pt-4"}`}>
        <Header profile={profile} appearance={appearance} socials={profile?.socials} />

        <div className="space-y-2 @md:space-y-2.5">
          {items.length === 0 ? (
            <p className="rounded-xl bg-white/10 px-4 py-3 text-center text-sm" style={{ color: "var(--p-text)" }}>
              {emptyText || "Aún no hay enlaces."}
            </p>
          ) : (
            items.map((item, index) => {
              const isCollection = item.type === "collection";
              // Un enlace suelto pegado a una colección (o al revés) lleva más aire para que se vea que está fuera
              const apart = index > 0 && (items[index - 1].type === "collection") !== isCollection;
              return (
                <div key={`${item.type}-${item.id ?? item.title}`} className={apart ? "pt-5 @md:pt-6" : undefined}>
                  {isCollection ? (
                    <Collection collection={item} onLinkClick={onLinkClick} />
                  ) : (
                    <LinkButton link={item} onLinkClick={onLinkClick} />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <footer className="mt-8 flex flex-col items-center gap-3 text-center text-xs" style={{ color: "var(--p-text)" }}>
        {ctaHref ? (
          <a href={ctaHref} className={`${cta} transition hover:-translate-y-0.5`}>Crea tu Mochi gratis</a>
        ) : (
          <span className={cta}>Crea tu Mochi gratis</span>
        )}
        <p className="flex items-center justify-center gap-1.5 opacity-70">Hecho con <MochiLogo /></p>
      </footer>
    </div>
  );
}

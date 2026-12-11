import Link from "next/dist/client/link";
import React from "react";
import Image from "next/image";

const Logo = () => {
  return (
    <div>
      <Link
        href="/"
        className="flex items-center gap-2 font-display text-xl font-bold text-foreground"
      >
        <Image
          src="/images/medikgetLogo.png"
          alt="MedikGet Logo"
          width={80}
          height={80}
          className="w-auto h-auto"
          priority
        />
      </Link>
    </div>
  );
};

export default Logo;

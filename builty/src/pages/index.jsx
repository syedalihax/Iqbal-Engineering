import React from "react";
import Layouts from "@layouts/Layouts";
import dynamic from "next/dynamic";
import Seo from "@components/Seo";

import { getSortedProjectsData } from "@library/projects";

import AboutSection from "@components/sections/About";
import ServicesSection from "@components/sections/Services";
import CountersSection from "@components/sections/Counters";
import FeaturesSection from "@components/sections/Features";
import RenovationSection from "@components/sections/Renovation";

const HeroSlider = dynamic( () => import("@components/sliders/Hero"), { ssr: false } );
const ProjectsSlider = dynamic( () => import("@components/sliders/Projects"), { ssr: false } );

const Home1 = (props) => {
  return (
    <Layouts transparent>
      <>
        <Seo localBusiness />
        <HeroSlider />
        <ServicesSection />
        <AboutSection />
        <CountersSection />
        <ProjectsSlider projects={props.projects} />
        <FeaturesSection />
        <RenovationSection />
      </>
    </Layouts>
  );
};
export default Home1;

export async function getStaticProps() {
  const allProjects = getSortedProjectsData();

  return {
    props: {
      projects: allProjects
    }
  }
}
import Layouts from "@layouts/Layouts";
import PageBanner from "@components/PageBanner";
import Link from "next/link";
import { sliderProps } from "@common/sliderProps";
import { Swiper, SwiperSlide } from "swiper/react";

import { getProjectsData, getProjectDataWithOverrides } from "@library/projects";

import RelatedProjectsSection from "@components/RelatedProjects";
import CallToActionSection from "@components/sections/CallToAction";
import Seo from "@components/Seo";

const ProjectDetail = ( props ) => {
  
  const postData = props.data;
  let prev_id, next_id, prev_key, next_key = 0;

  props.projects.forEach(function(item, key){
    if ( item.id == postData.id ) {
      prev_key = key - 1;
      next_key = key + 1;
    }
  })

  props.projects.forEach(function(item, key){
    if ( key == prev_key ) {
      prev_id = item.id;
    }
    if ( key == next_key ) {
      next_id = item.id;
    }
  })

  return (
    <Layouts>
      <Seo
        title={`${postData.title} Project`}
        description={postData.short}
        path={`/projects/${postData.id}`}
      />
      <PageBanner pageTitle={postData.title} pageDesc={postData.short} />

      <section className="gap detail-page">

        <div className="container">
          <ul className="next-prev-projects">
            {prev_id != 0 && prev_id != undefined &&
            <li className="prev">
              <Link href={`/projects/${prev_id}`}>
                <i className='fa-solid fa-arrow-left-long' />
              </Link>
            </li>
            }
            {next_id != 0 && next_id != undefined &&
            <li className="next">
              <Link href={`/projects/${next_id}`}>
                <i className='fa-solid fa-arrow-right-long' />
              </Link>
            </li>
            }
          </ul>
          <div className="row">
            <div className="col-lg-8 offset-lg-2">
              <div className="pr-dat">
                <div className="heading-style-2">
                  <div className="container p-0">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="data">
                          <span>Project Overview</span>
                          <h2>{postData.title}</h2>
                        </div>
                      </div>        
                    </div>
                  </div>
                </div>

                {postData.contentHtml != "" &&
                <div dangerouslySetInnerHTML={{__html : postData.contentHtml}} />
                }
                {postData.description &&
                <p className="project-description">{postData.description}</p>
                }
                
                {typeof postData.checklist != "undefined" &&
                <>
                  <h3>{postData.checklist.title}</h3>
                  <ul className="include">
                    {postData.checklist.items.map((item, key) => (
                    <li key={`checklist-item-${key}`}><i className="fa-solid fa-check" /> {item}</li>
                    ))}
                  </ul>
                </>
                }

                {typeof postData.details != "undefined" &&
                <div className="row space">
                  {postData.details.items.map((item, key) => (
                  <div key={`details-item-${key}`} className="col-lg-6 col-md-6 col-sm-12"  >
                    <div className="project-d-detail">
                      <div className="data">
                        <h3>{item.label}</h3>
                        <p>{item.value}</p>
                      </div>
                      <div className="d-flex-all icon">
                        <img src={item.icon} alt={item.alt} />
                      </div>
                    </div>
                  </div>
                  ))}
                </div>
                }
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {typeof postData.slider != "undefined" &&
        <>
          {/* Project Detail Slider Start */}
          <div className="gap no-top project-detail-slider project-detail-slider--inset">
            <div className="container-fluid g-0">
              <Swiper
                {...sliderProps.projDetailsSlider}
                className="p-d-slider"
              >
                {postData.slider.items.map((item, key) => (
                <SwiperSlide key={`pds-slide-${key}`} className="swiper-slide">
                <figure>
                  <img src={item.image} alt={item.alt} />
                </figure>
                </SwiperSlide>
                ))}
                <div className="swiper-pagination" />
              </Swiper>
            </div>
          </div>
          {/* Project Detail Slider Start */}
        </>
      }

      {Array.isArray(postData.images) && postData.images.length > 0 && (
        <div className="gap no-top project-detail-slider project-detail-slider--inset">
          <div className="container-fluid g-0">
            <Swiper
              {...sliderProps.projDetailsSlider}
              className="p-d-slider"
            >
              {postData.images.map((image, key) => (
                <SwiperSlide key={`project-image-${image.publicId || key}`} className="swiper-slide">
                  <figure>
                    <img
                      src={image.url}
                      alt={image.alt || `${postData.title} project image ${key + 1}`}
                    />
                  </figure>
                </SwiperSlide>
              ))}
              <div className="swiper-pagination" />
            </Swiper>
          </div>
        </div>
      )}

      <RelatedProjectsSection projects={props.related} />

      <CallToActionSection />

    </Layouts>
  );
};
export default ProjectDetail;

export async function getServerSideProps({ params }) {
  const allProjects = await getProjectsData();
  const postData = await getProjectDataWithOverrides(params.id, allProjects);

  if (!postData) {
    return { notFound: true };
  }

  const relatedProjects = allProjects
    .filter((project) => project.id !== postData.id)
    .sort((a, b) => a.category.localeCompare(b.category));

  return {
    props: {
      data: postData,
      related: relatedProjects,
      projects: allProjects
    }
  };
}
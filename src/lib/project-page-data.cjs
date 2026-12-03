function mergeProjectPageData(markdownData, project, contentHtml) {
  const result = { ...markdownData, ...project, contentHtml };
  const slider = project.slider || markdownData.slider;

  if (slider === undefined) {
    delete result.slider;
  } else {
    result.slider = slider;
  }

  return result;
}

module.exports = mergeProjectPageData;

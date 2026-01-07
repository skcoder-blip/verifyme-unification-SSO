/* Check if string is valid UUID */
function checkIfValidUUID(str: string) {
  // Regular expression to check if string is a valid UUID
  const regexExp =
    /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/gi;

  return regexExp.test(str);
}

function generateDateList(
  minDate: string | undefined,
  maxDate: string | undefined
) {
  const dateArray = [];

  if (minDate && maxDate) {
    // Convert to Date objects if they are not already
    const currentDate = new Date(minDate);
    const endDate = new Date(maxDate);

    while (currentDate <= endDate) {
      dateArray.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
      dateArray.push(new Date(currentDate));
    }
  }
  return dateArray;
}

const isValidDate = (date: string) => {
  return new Date(date).toString() !== 'Invalid Date' && isNaN(Number(date));
};

export { checkIfValidUUID, generateDateList,isValidDate };

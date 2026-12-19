function formattedDate(myDatetime: Date) {
  const date = myDatetime.toLocaleDateString(['es-ES'], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  return date;
}

function formattedTime(myDatetime: Date) {
  const time = myDatetime.toLocaleTimeString(['es-ES'], {
    hour: '2-digit',
    minute: '2-digit',
  });
  return time;
}

/** ¿Se editó el post en un día distinto al de publicación? */
function isUpdated(
  pubDateTime: string | Date,
  modDateTime: string | Date | undefined | null,
): modDateTime is string | Date {
  return (
    !!modDateTime &&
    formattedDate(new Date(modDateTime)) !==
      formattedDate(new Date(pubDateTime)) &&
    new Date(modDateTime) > new Date(pubDateTime)
  );
}

export { formattedDate, formattedTime, isUpdated };

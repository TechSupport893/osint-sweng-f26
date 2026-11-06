import { Document, Page, Text, View, StyleSheet, PDFViewer } from '@react-pdf/renderer';


// Styles for each component of the PDF, such as rows and cells
const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    backgroundColor: '#eeeeee',
  },

  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
  },

  table: {
    width: '100%',
  },

  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#cccccc',
    minHeight: 35,
    alignItems: 'center',
  },

  header: {
    backgroundColor: '#0099cb',
  },

  cell: {
    //flex: 1,
    padding: 8,
    fontSize: 10,
  },

  headerText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

// Creates the document itself and the structure for it, with example input for now
function MyDocument() {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.table}>
          
          <View style={[styles.row, styles.header,]} /*header for the table*/>
            <Text style={[styles.cell, styles.headerText]}>
              Domain Information
            </Text>
          </View>

          <View style={styles.row} /*example input*/>
            <Text style={[styles.cell, { width: '25%' }]}>Example Input 1</Text>
            <Text style={[styles.cell, { width: '75%' }]}>1</Text>
            
          </View>

          <View style={styles.row} /*example input*/>
            <Text style={[styles.cell, { width: '25%' }]}>Example Input 2</Text>
            <Text style={[styles.cell, { width: '75%' }]}>1</Text>
            
          </View>

          <View style={styles.row} /*example input*/>
            <Text style={[styles.cell, { width: '25%' }]}>Example Input 3</Text>
            <Text style={[styles.cell, { width: '75%' }]}>1</Text>
          </View>

          <View style={[styles.row, styles.header,]} /*header for the table*/>
            <Text style={[styles.cell, styles.headerText]}>
              Registrant Contact
            </Text>
          </View>

          <View style={styles.row} /*example input*/>
            <Text style={[styles.cell, { width: '25%' }]}>Example Input 1</Text>
            <Text style={[styles.cell, { width: '75%' }]}>1</Text>
            
          </View>
          
        </View>
      </Page>
    </Document>
  );
}


export default function PDFGenerator() { //contains information about the actual viewer itself
  return (
    <div className="w-full flex justify-center py-8">
      <div className="w-full max-w-[800px] h-[1170px]">
        <PDFViewer width="100%" height="100%" style={{ border: "none" }}>
          <MyDocument />
        </PDFViewer>
      </div>
    </div>
  );
}
